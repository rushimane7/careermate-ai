from flask import Blueprint, request, jsonify
from app.config.db import get_db_connection
from app.services.ai_service import get_interview_feedback
import jwt
import os
import json
import requests

interview_bp = Blueprint('interview', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except:
        return None

@interview_bp.route('/start', methods=['POST', 'OPTIONS'])
def start_interview():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()
    role = data.get('role', 'Software Developer')
    q_type = data.get('type', 'technical')
    difficulty = data.get('difficulty', 'Medium') # ✅ नवीन पॅरामीटर

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO interview_sessions (user_id, role_target, interview_type) VALUES (%s, %s, %s)",
            (user_id, role, q_type)
        )
        session_id = cursor.lastrowid
        conn.commit()
        conn.close()
    except Exception as e:
        print("DB Error:", e)
        return jsonify({"error": "Database error"}), 500

    try:
        api_key = os.getenv('OPENROUTER_API_KEY')

        # ✅ डिफिकल्टी नुसार प्रॉम्प्ट बदलला आहे
        prompt = f"""
        Generate exactly 3 {q_type} interview questions for a {role} position.
        Difficulty Level: {difficulty}
        - If 'Easy': Ask basic conceptual questions (Fresher level).
        - If 'Medium': Ask practical application questions.
        - If 'Hard': Ask advanced scenario-based or system design questions.
        Return ONLY a JSON array of strings.
        """

        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            data=json.dumps({
                "model": os.getenv('OPENROUTER_MODEL', 'openrouter/free'),
                "messages": [{"role": "user", "content": prompt}]
            }),
            timeout=90 # वेळ वाढवला
        )

        if response.status_code != 200:
            raise Exception(f"API Status: {response.status_code}")

        result_text = response.json()['choices'][0]['message']['content']

        import re
        json_match = re.search(r'\[.*\]', result_text, re.DOTALL)
        if json_match:
            questions = json.loads(json_match.group(0))
        else:
            raise Exception("No JSON array found")

    except Exception as e:
        print("AI Error (Questions), using fallback:", e)
        questions = ["Tell me about yourself.", "What are your strengths?", "Why should we hire you?"]

    return jsonify({"session_id": session_id, "questions": questions}), 200

@interview_bp.route('/evaluate', methods=['POST', 'OPTIONS'])
def evaluate_answer():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()
    question = data.get('question')
    answer = data.get('answer')
    session_id = data.get('session_id')

    if not answer or len(answer) < 10:
        return jsonify({"error": "Answer is too short."}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO interview_questions (session_id, question_text, user_answer, answered_at) VALUES (%s, %s, %s, NOW())",
            (session_id, question, answer)
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print("DB Error (Evaluate):", e)

    ai_result = get_interview_feedback(question, answer)

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE interview_questions SET score = %s, ai_feedback = %s WHERE session_id = %s AND question_text = %s ORDER BY id DESC LIMIT 1",
            (ai_result.get('score', 0), ai_result.get('feedback', ''), session_id, question)
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print("DB Error (Score Update):", e)

    return jsonify({"evaluation": ai_result}), 200

@interview_bp.route('/history', methods=['GET', 'OPTIONS'])
def get_interview_history():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT s.id, s.role_target, s.interview_type, s.total_score, s.started_at,
                   COUNT(q.id) as total_questions, AVG(q.score) as avg_score
            FROM interview_sessions s
            LEFT JOIN interview_questions q ON s.id = q.session_id
            WHERE s.user_id = %s AND s.status = 'completed'
            GROUP BY s.id
            ORDER BY s.started_at DESC
            LIMIT 5
        """, (user_id,))
        sessions = cursor.fetchall()

        latest_feedback = []
        if sessions:
            latest_session_id = sessions[0]['id']
            cursor.execute("""
                SELECT question_text, user_answer, ai_feedback, score
                FROM interview_questions
                WHERE session_id = %s AND score IS NOT NULL
                ORDER BY score ASC LIMIT 3
            """, (latest_session_id,))
            latest_feedback = cursor.fetchall()

        conn.close()

        return jsonify({
            "sessions": sessions,
            "latest_weak_answers": latest_feedback
        }), 200
    except Exception as e:
        print("INTERVIEW HISTORY ERROR:", e)
        return jsonify({"error": str(e)}), 500
