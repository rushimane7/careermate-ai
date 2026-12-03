from flask import Blueprint, jsonify, request
from app.config.db import get_db_connection
import jwt
import os

dashboard_bp = Blueprint('dashboard', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except:
        return None

@dashboard_bp.route('/stats', methods=['GET', 'OPTIONS'])
def get_dashboard_stats():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # 1. User Info & Profile Completion
        cursor.execute("SELECT name, email, created_at FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()

        cursor.execute("SELECT headline, target_role, location FROM user_profiles WHERE user_id = %s", (user_id,))
        profile = cursor.fetchone()

        profile_fields = [user['name'], user['email'], profile['headline'] if profile else None, profile['target_role'] if profile else None, profile['location'] if profile else None]
        filled_fields = sum(1 for f in profile_fields if f)
        profile_completion = int((filled_fields / len(profile_fields)) * 100)

        # 2. Resume Score (ATS)
        cursor.execute("SELECT score FROM resumes WHERE user_id = %s ORDER BY created_at DESC LIMIT 1", (user_id,))
        resume = cursor.fetchone()
        resume_score = resume['score'] if resume and resume['score'] else 0

        # 3. Placement Readiness Score (Average of Resume, Interview, and Profile)
        cursor.execute("SELECT AVG(score) as avg_score FROM interview_questions q JOIN interview_sessions s ON q.session_id = s.id WHERE s.user_id = %s", (user_id,))
        interview_avg = cursor.fetchone()['avg_score'] or 0
        readiness_score = int((resume_score + interview_avg + profile_completion) / 3)

        # 4. Coding Performance (Dummy data as we don't have a coding module yet)
        coding_performance = [
            {"name": 'Arrays', "score": 80},
            {"name": 'Strings', "score": 65},
            {"name": 'Trees', "score": 90},
            {"name": 'DP', "score": 50},
            {"name": 'Graphs', "score": 70},
        ]

        # 5. Recent Activity
        cursor.execute("SELECT activity_type, description, created_at FROM activity_log WHERE user_id = %s ORDER BY created_at DESC LIMIT 5", (user_id,))
        activities = cursor.fetchall()

        # 6. AI Recommendations
        recommendations = [
            {"title": "Improve Resume", "desc": "Add missing keywords like AWS, Docker to increase your ATS score.", "action": "/app/resume"},
            {"title": "Practice Interview", "desc": "Your average interview score is low. Take a mock interview today.", "action": "/app/interview"},
            {"title": "Learn New Skill", "desc": "Based on your target role, learning React could boost your profile.", "action": "/app/skill-gap"},
        ]

        conn.close()

        return jsonify({
            "name": user['name'],
            "profile_completion": profile_completion,
            "resume_score": resume_score,
            "readiness_score": readiness_score,
            "coding_performance": coding_performance,
            "recent_activities": activities,
            "recommendations": recommendations
        }), 200

    except Exception as e:
        print("DASHBOARD ERROR:", e)
        return jsonify({"error": str(e)}), 500
