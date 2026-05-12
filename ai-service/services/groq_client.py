import os
import time
import logging
import hashlib
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

# ------------------------------------------------------------------ #
#  Constants                                                           #
# ------------------------------------------------------------------ #
GROQ_MODEL      = "llama-3.3-70b-versatile"
MAX_TOKENS      = 1000
TEMPERATURE_FACTUAL  = 0.3   # for describe / recommend (factual)
TEMPERATURE_CREATIVE = 0.7   # for generate-report (more detailed)
MAX_RETRIES     = 3
RETRY_BACKOFF   = [1, 2, 4]  # seconds between retries

# ------------------------------------------------------------------ #
#  Redis cache (optional — falls back gracefully if Redis unavailable) #
# ------------------------------------------------------------------ #
_redis_client = None

def _get_redis():
    global _redis_client
    if _redis_client is not None:
        return _redis_client
    try:
        import redis
        _redis_client = redis.from_url(
            os.getenv("REDIS_URL", "redis://localhost:6379"),
            decode_responses=True,
            socket_connect_timeout=2,
        )
        _redis_client.ping()
        logger.info("✅ Redis cache connected")
    except Exception as e:
        logger.warning(f"⚠️  Redis unavailable — AI responses will not be cached: {e}")
        _redis_client = None
    return _redis_client


def _cache_key(prompt: str) -> str:
    """SHA-256 key so sensitive input is never stored as plain text."""
    return "ai:cache:" + hashlib.sha256(prompt.encode()).hexdigest()


def _get_cached(prompt: str):
    r = _get_redis()
    if not r:
        return None
    try:
        value = r.get(_cache_key(prompt))
        return json.loads(value) if value else None
    except Exception as e:
        logger.warning(f"Cache read error: {e}")
        return None


def _set_cached(prompt: str, response: dict, ttl: int = 900):
    """Cache for 15 minutes (900 s) as per project spec."""
    r = _get_redis()
    if not r:
        return
    try:
        r.setex(_cache_key(prompt), ttl, json.dumps(response))
    except Exception as e:
        logger.warning(f"Cache write error: {e}")


# ------------------------------------------------------------------ #
#  Groq API client                                                     #
# ------------------------------------------------------------------ #
def call_groq(
    system_prompt: str,
    user_content: str,
    temperature: float = TEMPERATURE_FACTUAL,
    use_cache: bool = True,
) -> dict:
    """
    Call Groq API with retry + exponential backoff.
    Returns a dict with keys: `text`, `is_fallback`, `model`, `response_time_ms`.
    Never raises — always returns a usable response.
    """
    full_prompt = system_prompt + user_content  # used only for cache key
    start = time.time()

    # 1. Check cache
    if use_cache:
        cached = _get_cached(full_prompt)
        if cached:
            logger.info("Cache hit — returning cached AI response")
            cached["from_cache"] = True
            return cached

    # 2. Try Groq with retries
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))

    for attempt in range(MAX_RETRIES):
        try:
            response = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user",   "content": user_content},
                ],
                max_tokens=MAX_TOKENS,
                temperature=temperature,
            )
            text = response.choices[0].message.content.strip()
            elapsed = int((time.time() - start) * 1000)

            result = {
                "text": text,
                "is_fallback": False,
                "from_cache": False,
                "model": GROQ_MODEL,
                "response_time_ms": elapsed,
            }

            # Cache successful response
            if use_cache:
                _set_cached(full_prompt, result)

            logger.info(f"Groq call succeeded in {elapsed}ms (attempt {attempt + 1})")
            return result

        except Exception as e:
            wait = RETRY_BACKOFF[attempt] if attempt < len(RETRY_BACKOFF) else 4
            logger.warning(f"Groq attempt {attempt + 1} failed: {e}. Retrying in {wait}s...")
            if attempt < MAX_RETRIES - 1:
                time.sleep(wait)

    # 3. All retries failed — return fallback
    elapsed = int((time.time() - start) * 1000)
    logger.error("All Groq retries exhausted — returning fallback response")
    return {
        "text": None,
        "is_fallback": True,
        "from_cache": False,
        "model": GROQ_MODEL,
        "response_time_ms": elapsed,
        "error": "AI service temporarily unavailable. Please try again later.",
    }