import logging
import threading
import time

logger = logging.getLogger(__name__)

# Model name — small, fast, good quality
MODEL_NAME = "all-MiniLM-L6-v2"

_model       = None
_model_lock  = threading.Lock()
_load_status = "not_started"   # not_started | loading | ready | failed
_load_time_ms = 0


def preload_model():
    """
    Pre-load sentence-transformers model at app startup in a background thread.
    This ensures the first real request is fast (no cold-start delay).
    """
    global _model, _load_status, _load_time_ms

    def _load():
        global _model, _load_status, _load_time_ms
        _load_status = "loading"
        start = time.time()
        try:
            from sentence_transformers import SentenceTransformer
            logger.info(f"⏳ Loading sentence-transformer model '{MODEL_NAME}'...")
            with _model_lock:
                _model = SentenceTransformer(MODEL_NAME)
            _load_time_ms = int((time.time() - start) * 1000)
            _load_status  = "ready"
            logger.info(f"✅ Sentence-transformer model loaded in {_load_time_ms}ms")
        except Exception as e:
            _load_status = "failed"
            logger.error(f"❌ Failed to load sentence-transformer model: {e}")

    thread = threading.Thread(target=_load, name="model-preloader", daemon=True)
    thread.start()


def get_model():
    """Return the loaded model, or None if not ready yet."""
    if _load_status != "ready":
        return None
    return _model


def encode(texts: list[str]) -> list | None:
    """
    Encode a list of strings into embeddings.
    Returns None if model not ready — caller should fall back gracefully.
    """
    model = get_model()
    if model is None:
        logger.warning("Sentence-transformer model not ready — skipping embedding")
        return None
    try:
        with _model_lock:
            embeddings = model.encode(texts, show_progress_bar=False)
        return embeddings.tolist()
    except Exception as e:
        logger.error(f"Encoding failed: {e}")
        return None


def model_status() -> dict:
    return {
        "model":        MODEL_NAME,
        "status":       _load_status,
        "load_time_ms": _load_time_ms,
    }