import os
import time
import logging
from flask import Flask, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Track service start time for uptime
START_TIME = time.time()

def create_app():
    app = Flask(__name__)

    # ------------------------------------------------------------------ #
    #  Rate Limiter — 30 requests per minute per IP (project requirement) #
    # ------------------------------------------------------------------ #
    limiter = Limiter(
        get_remote_address,
        app=app,
        default_limits=["30 per minute"],
        storage_uri=os.getenv("REDIS_URL", "memory://") if not os.getenv("REDIS_URL", "").startswith("redis://") else "memory://",    )

    # ------------------------------------------------------------------ #
    #  Security Headers Middleware                                         #
    # ------------------------------------------------------------------ #
    @app.after_request
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    # ------------------------------------------------------------------ #
    #  Register Blueprints (routes)                                        #
    # ------------------------------------------------------------------ #
    from routes.describe import describe_bp
    from routes.recommend import recommend_bp
    from routes.report import report_bp
    from routes.health import health_bp

    app.register_blueprint(describe_bp)
    app.register_blueprint(recommend_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(health_bp)

    # Attach limiter to blueprints
    limiter.limit("30 per minute")(describe_bp)
    limiter.limit("30 per minute")(recommend_bp)
    limiter.limit("30 per minute")(report_bp)

    # ------------------------------------------------------------------ #
    #  Global Error Handlers                                               #
    # ------------------------------------------------------------------ #
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Endpoint not found", "status": 404}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"error": "Method not allowed", "status": 405}), 405

    @app.errorhandler(429)
    def rate_limit_exceeded(e):
        return jsonify({"error": "Rate limit exceeded. Max 30 requests/minute.", "status": 429}), 429

    @app.errorhandler(500)
    def internal_error(e):
        logger.error(f"Internal server error: {e}")
        return jsonify({"error": "Internal server error", "status": 500}), 500

    # ------------------------------------------------------------------ #
    #  Startup Tasks — preload model + seed ChromaDB                      #
    # ------------------------------------------------------------------ #
    with app.app_context():
        # 1. Preload sentence-transformers in background (non-blocking)
        try:
            from services.embeddings import preload_model
            preload_model()
        except Exception as e:
            logger.warning(f"Model preload skipped: {e}")

        # 2. Seed ChromaDB with SEBI LODR knowledge documents
        try:
            from services.seed_chroma import seed
            seed()
        except Exception as e:
            logger.warning(f"ChromaDB seed skipped (non-fatal): {e}")

    logger.info("✅ Flask AI Service started successfully on port 5000")
    return app


app = create_app()

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=os.getenv("FLASK_ENV", "production") == "development"
    )