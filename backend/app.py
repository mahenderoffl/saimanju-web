import logging
from pathlib import Path

from flask import Flask, jsonify, redirect, request, session, url_for

from blueprints.admin import admin_bp
from blueprints.public import public_bp
from config import Config
from db import get_db_conn
from firebase_service import init_firebase
from logging_config import configure_logging
from security import generate_csrf_token, hash_password


def create_app():
    configure_logging()

    app = Flask(__name__)
    app.config.from_object(Config)

    if not app.config["DATABASE_URL"]:
        app.logger.warning("DATABASE_URL is not set. DB routes will fail until configured.")

    app.register_blueprint(public_bp)
    app.register_blueprint(admin_bp)

    init_firebase(app.config["FIREBASE_SERVICE_ACCOUNT_JSON"])

    @app.context_processor
    def inject_template_values():
        return {"csrf_token": generate_csrf_token}

    @app.after_request
    def apply_cors_headers(response):
        origin = request.headers.get("Origin", "")
        allowed = app.config.get("ALLOWED_ORIGINS", [])
        if origin and origin in allowed:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Vary"] = "Origin"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-CSRF-Token, X-Requested-With"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        return response

    @app.route("/api/bookings", methods=["OPTIONS"])
    def preflight_bookings():
        return ("", 204)

    @app.errorhandler(401)
    def unauthorized(_):
        return redirect(url_for("admin.login_page"))

    @app.errorhandler(404)
    def not_found(_):
        return jsonify({"error": "Not found"}), 404 if request.path.startswith("/api/") else ("Not found", 404)

    @app.errorhandler(500)
    def server_error(err):
        logging.exception("Unhandled server error: %s", err)
        return jsonify({"error": "Internal server error"}), 500 if request.path.startswith("/api/") else ("Internal server error", 500)

    @app.cli.command("init-db")
    def init_db_command():
        schema_path = Path(__file__).parent / "schema.sql"
        sql = schema_path.read_text(encoding="utf-8")

        with get_db_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
                cur.execute("SELECT id FROM admin_users WHERE username = %s", (app.config["ADMIN_USERNAME"],))
                if cur.fetchone() is None:
                    cur.execute(
                        "INSERT INTO admin_users (username, password_hash) VALUES (%s, %s)",
                        (app.config["ADMIN_USERNAME"], hash_password(app.config["ADMIN_PASSWORD"])),
                    )

        print("Database initialized and default admin ensured.")

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
