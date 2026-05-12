import json
import logging
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from services.groq_client import call_groq, TEMPERATURE_FACTUAL
from services.sanitizer import sanitize_input, validate_required_fields

logger = logging.getLogger(__name__)
describe_bp = Blueprint("describe", __name__)

FALLBACK_RESPONSE = {
    "description": "Unable to generate description at this time. Please try again.",
    "regulation_reference": "N/A",
    "compliance_category": "Other",
    "risk_level": "Medium",
    "risk_justification": "Unable to assess — AI service unavailable.",
    "applicable_entities": "N/A",
    "key_obligations": [],
    "is_fallback": True,
}


def _load_prompt() -> str:
    with open("prompts/describe_prompt.txt", "r") as f:
        return f.read()


@describe_bp.route("/describe", methods=["POST"])
def describe():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON", "status": 400}), 400

    is_valid, error_msg = validate_required_fields(data, ["title"])
    if not is_valid:
        return jsonify({"error": error_msg, "status": 400}), 400

    # Sanitize title — required
    title, title_safe = sanitize_input(data.get("title", ""))
    if not title_safe:
        return jsonify({"error": "Input contains invalid or potentially harmful content.", "status": 400}), 400

    # Sanitize optional fields — only if provided
    description = data.get("description", "")
    if description:
        description, desc_safe = sanitize_input(description)
        if not desc_safe:
            return jsonify({"error": "Input contains invalid or potentially harmful content.", "status": 400}), 400

    regulation_type = data.get("regulation_type", "")
    if regulation_type:
        regulation_type, reg_safe = sanitize_input(regulation_type)
        if not reg_safe:
            return jsonify({"error": "Input contains invalid or potentially harmful content.", "status": 400}), 400

    user_content = (
        f"Compliance Item Title: {title}\n"
        f"Description: {description if description else 'Not provided'}\n"
        f"Regulation Type: {regulation_type if regulation_type else 'Not specified'}\n\n"
        f"Please provide a structured analysis of this SEBI LODR compliance item."
    )

    system_prompt = _load_prompt()
    result = call_groq(system_prompt, user_content, temperature=TEMPERATURE_FACTUAL)

    if result["is_fallback"]:
        response_data = FALLBACK_RESPONSE.copy()
        response_data["generated_at"] = datetime.now(timezone.utc).isoformat()
        return jsonify(response_data), 200

    try:
        parsed = json.loads(result["text"])
    except json.JSONDecodeError:
        logger.warning("Groq returned non-JSON for /describe — attempting extraction")
        parsed = _extract_json_fallback(result["text"]) or FALLBACK_RESPONSE.copy()

    parsed["is_fallback"] = False
    parsed["generated_at"] = datetime.now(timezone.utc).isoformat()
    parsed["response_time_ms"] = result.get("response_time_ms")
    parsed["from_cache"] = result.get("from_cache", False)

    return jsonify(parsed), 200


def _extract_json_fallback(text: str) -> dict | None:
    import re
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    return None