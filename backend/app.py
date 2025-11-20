# backend/app.py
from flask import Flask, jsonify
from flask_cors import CORS
from datetime import timedelta

from database import init_db, db
from jwt_utils import jwt

# -------------------------
# Import Blueprints
# -------------------------
from routes.auth_routes import auth_bp
from routes.user_routes import users_bp
from routes.course_routes import courses_bp
from routes.student_routes import students_bp
from routes.enrollment_routes import enrollment_bp
from routes.payment_routes import payments_bp
from routes.certificate_routes import certificates_bp
from routes.audit_routes import audit_bp


def create_app():
    app = Flask(__name__)

    # ---------------------------------------
    # CONFIGURATION
    # ---------------------------------------
    app.config["SECRET_KEY"] = "super-secret-key"
    app.config["JWT_SECRET_KEY"] = "jwt-secret-key"
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=8)

    # Database (SQLite or MySQL)
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///academy.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # ---------------------------------------
    # EXTENSIONS INIT
    # ---------------------------------------
    CORS(app)
    init_db(app)       # database.py
    jwt.init_app(app)  # jwt_utils.py

    # ---------------------------------------
    # REGISTER BLUEPRINTS
    # ---------------------------------------
    app.register_blueprint(auth_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(courses_bp)
    app.register_blueprint(students_bp)
    app.register_blueprint(enrollment_bp)
    app.register_blueprint(payments_bp)
    app.register_blueprint(certificates_bp)
    app.register_blueprint(audit_bp)

    # ---------------------------------------
    # Create tables
    # ---------------------------------------
    with app.app_context():
        db.create_all()

    # ---------------------------------------
    # HEALTH CHECK ENDPOINT
    # ---------------------------------------
    @app.route("/")
    def home():
        return jsonify({"status": "OK", "message": "Elevare Academy API running"})

    return app


# ---------------------------------------
# ENTRY POINT
# ---------------------------------------
if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
