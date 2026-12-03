from flask import Blueprint, request, jsonify
from app.config.db import get_db_connection
from app.services.pdf_service import extract_text_from_pdf
from app.services.ai_service import analyze_resume_with_ai
import jwt
import os
import json

resume_bp = Blueprint('resume', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except:
        return None

@resume_bp.route('/upload', methods=['POST', 'OPTIONS'])
def upload_resume():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files['file']
    if file.filename == '' or not file.filename.endswith('.pdf'):
        return jsonify({"error": "Please upload a valid PDF file"}), 400

    try:
        text = extract_text_from_pdf(file)
        if not text or len(text) < 50:
            return jsonify({"error": "Could not extract enough text from PDF. It might be a scanned image."}), 400

        ai_result = analyze_resume_with_ai(text)
        if isinstance(ai_result, dict) and "error" in ai_result:
            return jsonify({"error": f"AI Analysis failed: {ai_result.get('details', 'Unknown error')}"}), 500

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO resumes (user_id, file_name, file_path, file_size, extracted_text, score, status) VALUES (%s, %s, %s, %s, %s, %s, 'analyzed')",
            (user_id, file.filename, "temp", 0, text, ai_result.get('score', 0))
        )
        resume_id = cursor.lastrowid

        cursor.execute(
            "INSERT INTO resume_analyses (resume_id, detected_skills, missing_skills, suggestions, strengths, summary) VALUES (%s, %s, %s, %s, %s, %s)",
            (resume_id,
             json.dumps(ai_result.get('detected_skills', [])),
             json.dumps(ai_result.get('missing_skills', [])),
             json.dumps(ai_result.get('suggestions', [])),
             json.dumps(ai_result.get('strengths', [])),
             ai_result.get('summary', ''))
        )

        cursor.execute(
            "INSERT INTO activity_log (user_id, activity_type, description) VALUES (%s, 'RESUME_UPLOAD', 'Uploaded and analyzed a resume')",
            (user_id,)
        )

        conn.commit()
        conn.close()

        return jsonify({"message": "Resume analyzed successfully", "analysis": ai_result}), 200

    except Exception as e:
        print("RESUME UPLOAD ERROR:", str(e))
        return jsonify({"error": f"Server Error: {str(e)}"}), 500
