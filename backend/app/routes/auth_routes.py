from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from app.config.db import get_db_connection
import jwt
import datetime
import os
import re

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request body"}), 400

    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')

    if not name or not email or not password or not phone:
        return jsonify({"error": "Name, email, password, and mobile number are required"}), 400
    if not isinstance(phone, str) or re.fullmatch(r"[0-9]{10}", phone) is None:
        return jsonify({"error": "Mobile number must contain exactly 10 digits"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already registered"}), 400

        hashed_pw = generate_password_hash(password)
        cursor.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)",
            (name, email, hashed_pw)
        )
        user_id = cursor.lastrowid

        cursor.execute(
            "INSERT INTO user_profiles (user_id, phone) VALUES (%s, %s)",
            (user_id, phone)
        )
        conn.commit()

        conn.close()
        return jsonify({"message": "User registered successfully"}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # ✅ तुमच्या स्कीम्यानुसार JOIN क्वेरी
        query = """
            SELECT u.id, u.name, u.email, u.password_hash, u.created_at, p.phone
            FROM users u
            LEFT JOIN user_profiles p ON u.id = p.user_id
            WHERE u.email = %s
        """
        cursor.execute(query, (email,))
        user = cursor.fetchone()
        conn.close()

        if not user or not check_password_hash(user['password_hash'], password):
            return jsonify({"error": "Invalid email or password"}), 401

        # तारीख ISO फॉर्मेटमध्ये बदलणे (जेणेकरून फ्रंटएंडवर सहज वाचता येईल)
        created_at = user['created_at'].isoformat() if user['created_at'] else None

        token = jwt.encode({
            'user_id': user['id'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }, os.getenv('JWT_SECRET'), algorithm="HS256")

        # ✅ फ्रंटएंडला phone आणि created_at पाठवणे
        return jsonify({
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user['id'],
                "name": user['name'],
                "email": user['email'],
                "phone": user['phone'] if user['phone'] else "",
                "created_at": created_at
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
