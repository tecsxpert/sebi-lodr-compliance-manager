import time
import logging
import os
from datetime import datetime, timezone
from flask import Blueprint, jsonify
from services.groq_client import GROQ_MODEL

logger = logging.getLogger(__name__)
health_bp = Blueprint("health", __name__)

# Track response times for average calculation
_response_times = []
START_TIME = time.time()


def record_response_time(ms: int):
    """Called by other routes to track response times."""
    _response_times.append(ms)
    if len(_response_times) > 100:
        _response_times.pop(0)  # Keep only last 100


def _get_avg_response_time() -> float:
    if not _response_times:
        return 0.0
    return round(sum(_response_times) / len(_response_times), 2)


def _check_redis() -> str:
    try:
        import redis
        r = redis.from_url(
            os.getenv("REDIS_URL", "redis://localhost:6379"),
            socket_connect_timeout=1
        )
        r.ping()
        return "connected"
    except Exception:
        return "unavailable"


def _check_groq() -> str:
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key or api_key == "your-key-here":
        return "not_configured"
    return "configured"


def _check_chromadb() -> dict:
    try:
        from services.chroma_service import get_collection
        col = get_collection()
        return {"status": "connected", "document_count": col.count()}
    except Exception as e:
        return {"status": "unavailable", "error": str(e)}


def _check_embeddings() -> dict:
    try:
        from services.embeddings import model_status
        return model_status()
    except Exception as e:
        return {"status": "unavailable", "error": str(e)}


@health_bp.route("/health", methods=["GET"])
def health():
    """
    GET /health
    Returns service health: model info, avg response time, uptime.
    """
    uptime_seconds = int(time.time() - START_TIME)
    uptime_str = _format_uptime(uptime_seconds)

    status = {
        "status": "healthy",
        "service": "SEBI LODR AI Service",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "uptime": uptime_str,
        "uptime_seconds": uptime_seconds,
        "model": GROQ_MODEL,
        "avg_response_time_ms": _get_avg_response_time(),
        "total_requests_tracked": len(_response_times),
        "dependencies": {
            "groq_api":    _check_groq(),
            "redis":       _check_redis(),
            "chromadb":    _check_chromadb(),
            "embeddings":  _check_embeddings(),
        },
        "endpoints": [
            {"path": "/describe",         "method": "POST", "status": "active"},
            {"path": "/recommend",        "method": "POST", "status": "active"},
            {"path": "/generate-report",  "method": "POST", "status": "active"},
            {"path": "/health",           "method": "GET",  "status": "active"},
        ]
    }

    return jsonify(status), 200


def _format_uptime(seconds: int) -> str:
    days    = seconds // 86400
    hours   = (seconds % 86400) // 3600
    minutes = (seconds % 3600) // 60
    secs    = seconds % 60
    parts = []
    if days:    parts.append(f"{days}d")
    if hours:   parts.append(f"{hours}h")
    if minutes: parts.append(f"{minutes}m")
    parts.append(f"{secs}s")
    return " ".join(parts)