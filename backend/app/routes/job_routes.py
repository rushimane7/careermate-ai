from flask import Blueprint, request, jsonify
from app.config.db import get_db_connection
import jwt
import os
import json

job_bp = Blueprint('jobs', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    print("AUTH HEADER:", auth)  # <--- डीबगिंगसाठी
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except Exception as e:
        print("JWT ERROR:", e)
        return None

@job_bp.route('', methods=['GET', 'OPTIONS'])
def get_all_jobs():
    if request.method == 'OPTIONS':
        return jsonify({}), 200

    user_id = get_user_id(request)
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    search = request.args.get('search', '')

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # युजरचं शेवटचं रेझ्युमे आणि स्किल्स शोधा
        cursor.execute("""
            SELECT detected_skills FROM resume_analyses ra
            JOIN resumes r ON ra.resume_id = r.id
            WHERE r.user_id = %s ORDER BY r.created_at DESC LIMIT 1
        """, (user_id,))
        resume_data = cursor.fetchone()

        user_skills = []
        if resume_data and resume_data['detected_skills']:
            try:
                user_skills = [str(s).lower() for s in json.loads(resume_data['detected_skills'])]
            except:
                pass

        # जॉब्स शोधा
        if search:
            cursor.execute("SELECT * FROM jobs WHERE title LIKE %s OR company LIKE %s", (f"%{search}%", f"%{search}%"))
        else:
            cursor.execute("SELECT * FROM jobs")

        jobs = list(cursor.fetchall())
        conn.close()

        # मॅच स्कोअर काढा
        for job in jobs:
            try:
                req_skills = []
                if job['required_skills']:
                    skills_data = json.loads(job['required_skills'])
                    if isinstance(skills_data, list):
                        req_skills = [str(s).lower() for s in skills_data]
            except:
                req_skills = []

            if len(req_skills) > 0:
                matched = set(user_skills).intersection(set(req_skills))
                match_percent = int((len(matched) / len(req_skills)) * 100)
            else:
                match_percent = 0

            job['match_score'] = match_percent

        jobs.sort(key=lambda x: x['match_score'], reverse=True)

        return jsonify(jobs), 200
    except Exception as e:
        print("JOB ERROR:", str(e))
        return jsonify({"error": "Failed to load jobs"}), 500

@job_bp.route('/save/<int:job_id>', methods=['POST', 'OPTIONS'])
def save_job(job_id):
    if request.method == 'OPTIONS':
        return jsonify({}), 200

    user_id = get_user_id(request)
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM saved_jobs WHERE user_id = %s AND job_id = %s", (user_id, job_id))
        if cursor.fetchone():
            return jsonify({"message": "Job already saved"}), 200

        cursor.execute("INSERT INTO saved_jobs (user_id, job_id) VALUES (%s, %s)", (user_id, job_id))
        conn.commit()
        conn.close()

        return jsonify({"message": "Job saved successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
