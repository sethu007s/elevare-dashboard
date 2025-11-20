from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os
from database.connection import get_db_connection

auth = Blueprint('auth', __name__)

# ------------------------
# REGISTER
# ------------------------
@auth.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    password_hash = generate_password_hash(password)

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            INSERT INTO users (name, email, password_hash)
            VALUES (%s, %s, %s)
        """, (name, email, password_hash))
        db.commit()

        return jsonify({"message": "User registered successfully"}), 201

    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400

    finally:
        cursor.close()
        db.close()


# ------------------------
# LOGIN
# ------------------------
@auth.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
    user = cursor.fetchone()

    if user and check_password_hash(user["password_hash"], password):
        token = jwt.encode(
            {
                "user_id": user["id"],
                "email": user["email"],
                "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=10)
            },
            os.getenv("JWT_SECRET"),
            algorithm="HS256"
        )

        return jsonify({"token": token}), 200

    return jsonify({"error": "Invalid email or password"}), 401


# ------------------------
# PROTECTED ROUTE
# ------------------------
def token_required(f):
    def wrapper(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            token = request.headers["Authorization"].split(" ")[1]

        if not token:
            return jsonify({"message": "Token missing"}), 401

        try:
            data = jwt.decode(token, os.getenv("JWT_SECRET"), algorithms=["HS256"])
            user_id = data["user_id"]
        except:
            return jsonify({"error": "Invalid or expired token"}), 401

        return f(user_id, *args, **kwargs)

    wrapper.__name__ = f.__name__
    return wrapper


@auth.route('/protected', methods=['GET'])
@token_required
def protected(user_id):
    return jsonify({"message": f"Hello user {user_id}, this is protected data"}), 200
