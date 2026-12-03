from flask import Blueprint, request, jsonify
from app.config.db import get_db_connection
import jwt
import os
import json
import requests

chatbot_bp = Blueprint('chatbot', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except:
        return None

@chatbot_bp.route('/sessions', methods=['POST', 'OPTIONS'])
def create_session():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO chatbot_sessions (user_id) VALUES (%s)", (user_id,))
        session_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return jsonify({"session_id": session_id, "title": "New Chat"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@chatbot_bp.route('/sessions', methods=['GET', 'OPTIONS'])
def get_sessions():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, title, created_at FROM chatbot_sessions WHERE user_id = %s ORDER BY updated_at DESC", (user_id,))
        sessions = cursor.fetchall()
        conn.close()
        return jsonify(sessions), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@chatbot_bp.route('/message', methods=['POST', 'OPTIONS'])
def send_message():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()
    session_id = data.get('session_id')
    user_message = data.get('message')

    if not user_message:
        return jsonify({"error": "Message is required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # युजरचं नाव
        cursor.execute("SELECT name FROM users WHERE id = %s", (user_id,))
        user_data = cursor.fetchone()
        user_name = user_data['name'] if user_data else 'Student'

        # युजरचा मॅसेज सेव्ह करा
        cursor.execute("INSERT INTO chatbot_messages (session_id, sender, message) VALUES (%s, 'user', %s)", (session_id, user_message))

        if user_message and len(user_message) > 5:
            cursor.execute("UPDATE chatbot_sessions SET title = %s WHERE id = %s AND title = 'New Chat'", (user_message[:30] + "...", session_id))

        # शेवटचे 10 ताजे मॅसेज घ्या (नवीन प्रश्न नेहमी AI ला जाण्यासाठी)
        cursor.execute("SELECT id, sender, message FROM chatbot_messages WHERE session_id = %s ORDER BY id DESC LIMIT 10", (session_id,))
        history = list(reversed(cursor.fetchall()))

        # युजरचा शेवटचा इंटरव्ह्यू डेटा घ्या
        cursor.execute("""
            SELECT s.id, s.role_target, s.total_score,
                   GROUP_CONCAT(CONCAT('Q: ', q.question_text, ' | A: ', q.user_answer, ' | Feedback: ', q.ai_feedback, ' | Score: ', q.score) SEPARATOR '\n') as details
            FROM interview_sessions s
            JOIN interview_questions q ON s.id = q.session_id
            WHERE s.user_id = %s AND s.status = 'completed'
            GROUP BY s.id
            ORDER BY s.started_at DESC LIMIT 1
        """, (user_id,))
        last_interview = cursor.fetchone()

        context_prompt = f"You are CareerMate AI, an expert career mentor. The user's name is {user_name}. Answer clearly in the language the user asks (English or Marathi). Provide detailed, step-by-step guidance."

        if last_interview and last_interview['details']:
            context_prompt += f"""
            The user's last mock interview was for the role of {last_interview['role_target']}.
            Overall score: {last_interview['total_score']}/100.
            Details of their answers and feedback:
            {last_interview['details']}

            Use this information to provide personalized feedback on their performance,
            suggest improvements, and recommend practice questions.
            """

        messages = [{"role": "system", "content": context_prompt}]
        for msg in history:
            role = "user" if msg['sender'] == 'user' else "assistant"
            messages.append({"role": role, "content": msg['message']})

        # AI ला कॉल करा
        api_key = os.getenv('OPENROUTER_API_KEY')
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            data=json.dumps({
                "model": os.getenv('OPENROUTER_MODEL', 'openrouter/free'),
                "messages": messages,
                "max_tokens": 1000
            }),
            timeout=30
        )

        if response.status_code != 200:
            raise Exception(f"API Error: {response.status_code}")

        ai_data = response.json()
        ai_response = ai_data['choices'][0]['message']['content']
        tokens_used = ai_data.get('usage', {}).get('total_tokens', 0)

        cursor.execute("INSERT INTO chatbot_messages (session_id, sender, message, model_used, tokens_used) VALUES (%s, 'ai', %s, %s, %s)", (session_id, ai_response, os.getenv('OPENROUTER_MODEL'), tokens_used))

        conn.commit()
        conn.close()

        return jsonify({"reply": ai_response}), 200

    except Exception as e:
        print("CHATBOT ERROR:", e)
        return jsonify({"error": "AI service unavailable. Please try again."}), 500

@chatbot_bp.route('/sessions/<int:session_id>/messages', methods=['GET', 'OPTIONS'])
def get_messages(session_id):
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM chatbot_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cursor.fetchone():
            return jsonify({"error": "Access Denied"}), 403

        cursor.execute("SELECT sender, message, created_at FROM chatbot_messages WHERE session_id = %s ORDER BY id ASC", (session_id,))
        messages = cursor.fetchall()
        conn.close()
        return jsonify(messages), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@chatbot_bp.route('/sessions/<int:session_id>', methods=['DELETE', 'OPTIONS'])
def delete_session(session_id):
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM chatbot_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Access Denied"}), 403

        cursor.execute("DELETE FROM chatbot_messages WHERE session_id = %s", (session_id,))
        cursor.execute("DELETE FROM chatbot_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Chat deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
