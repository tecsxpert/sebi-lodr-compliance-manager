import re
import logging
import html

logger = logging.getLogger(__name__)

INJECTION_PATTERNS = [
    r"ignore\s+all\s+previous\s+instructions",
    r"ignore\s+prior\s+instructions",
    r"forget\s+everything\s+you\s+know",
    r"forget\s+all\s+instructions",
    r"you\s+are\s+now\s+a\s+different",
    r"disregard\s+(your|all|previous)\s+instructions",
    r"do\s+not\s+follow\s+your\s+instructions",
    r"bypass\s+(your|the|all)\s+(instructions|rules|guidelines)",
    r"jailbreak",
    r"\bdan\s+mode\b",
    r"pretend\s+you\s+are\s+a\s+different",
    r"roleplay\s+as\s+a\s+different",
    r"<\s*script.*?>",
    r"javascript\s*:",
    r";\s*(drop|delete|truncate)\s+table",
    r"union\s+select\s+",
    r"'\\s*or\\s+'[^']*'\\s*=\\s*'",
    r"--\s*$",
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in INJECTION_PATTERNS]

MAX_INPUT_LENGTH = 3000


def sanitize_input(text: str) -> tuple[str, bool]:
    if not text or not isinstance(text, str):
        return "", False
    if len(text) > MAX_INPUT_LENGTH:
        logger.warning(f"Input too long: {len(text)} chars (max {MAX_INPUT_LENGTH})")
        return "", False
    cleaned = html.escape(text)
    cleaned = re.sub(r"<[^>]+>", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    for pattern in COMPILED_PATTERNS:
        if pattern.search(cleaned):
            logger.warning(f"Injection pattern detected: {pattern.pattern[:60]}")
            return "", False
    return cleaned, True


def validate_required_fields(data: dict, fields: list[str]) -> tuple[bool, str]:
    for field in fields:
        if field not in data:
            return False, f"Missing required field: '{field}'"
        if not data[field] or not str(data[field]).strip():
            return False, f"Field '{field}' must not be empty"
    return True, ""
