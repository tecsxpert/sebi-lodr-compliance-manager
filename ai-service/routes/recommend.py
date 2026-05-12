import json
import logging
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from services.groq_client import call_groq, TEMPERATURE_FACTUAL
from services.sanitizer import sanitize_input, validate_required_fields

logger = logging.getLogger(__name__)
recommend_bp = Blueprint("recommend", __name__)

FALLBACK_RESPONSE = {
    "recommendations": [
        {
            "action_type": "Immediate Action",
            "title": "Manual compliance review required",
            "description": "AI service is temporarily unavailable. Please conduct a manual review of this compliance item with your Company Secretary.",
            "priority": "High",
            "timeline": "Within 24 hours",
            "regulation_reference": "General Compliance"
        }
    ],
    "overall_compliance_status": "Requires Review",
    "summary": "AI-generated recommendations unavailable — manual review recommended.",
    "is_fallback": True,
}


def _load_prompt() -> str:
    with open("prompts/recommend_prompt.txt", "r") as f:
        return f.read()


@recommend_bp.route("/recommend", methods=["POST"])
def recommend():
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

    status = data.get("compliance_status", "")
    if status:
        status, s_safe = sanitize_input(status)
        if not s_safe:
            return jsonify({"error": "Input contains invalid or potentially harmful content.", "status": 400}), 400

    risk = data.get("risk_level", "")
    if risk:
        risk, r_safe = sanitize_input(risk)
        if not r_safe:
            return jsonify({"error": "Input contains invalid or potentially harmful content.", "status": 400}), 400

    user_content = (
        f"Compliance Item: {title}\n"
        f"Current Description: {description if description else 'Not provided'}\n"
        f"Current Compliance Status: {status if status else 'Unknown'}\n"
        f"Current Risk Level: {risk if risk else 'Unknown'}\n\n"
        f"Generate 3 actionable recommendations to address this compliance requirement."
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
        logger.warning("Groq returned non-JSON for /recommend")
        parsed = FALLBACK_RESPONSE.copy()
        parsed["is_fallback"] = True

    parsed["is_fallback"] = False
    parsed["generated_at"] = datetime.now(timezone.utc).isoformat()
    parsed["response_time_ms"] = result.get("response_time_ms")
    parsed["from_cache"] = result.get("from_cache", False)

    return jsonify(parsed), 200