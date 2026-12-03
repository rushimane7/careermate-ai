from flask import Blueprint, request, jsonify
import requests
import os
import json
import PyPDF2

skill_gap_bp = Blueprint('skill_gap', __name__)

def extract_text_from_pdf(pdf_file):
    try:
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        print("PDF ERROR:", e)
        return ""

@skill_gap_bp.route('/analyze', methods=['POST', 'OPTIONS'])
def analyze_skill_gap():
    if request.method == 'OPTIONS': return jsonify({}), 200

    target_role = request.form.get('target_role', 'Data Analyst')
    resume_file = request.files.get('resume')

    if not resume_file:
        return jsonify({"error": "Please upload a resume"}), 400

    resume_text = extract_text_from_pdf(resume_file)
    if not resume_text:
        return jsonify({"error": "Could not read PDF"}), 400

    # ✅ तुमच्या गरजेनुसार बदललेला प्रॉम्प्ट
    prompt = f"""
    You are an expert technical recruiter analyzing a resume for a specific job role.

    Candidate's Resume Text: {resume_text[:3500]}
    Target Role: {target_role}

    TASK:
    1. Extract ONLY the core software/technical skills and technologies the candidate already knows from the resume (e.g., Python, SQL, React, Machine Learning, AWS, Data Structures).
       - CRITICAL: IGNORE hardware components (like Arduino, ESP32, sensors, MPU6050), soft skills (like Problem Solving, Communication), and generic terms. Only list recognized software/tech skills.

    2. Identify the MOST IMPORTANT technical skills MISSING for the target role: {target_role}.
       - Only list skills that are essential for this specific role.

    3. Provide a step-by-step learning roadmap to acquire these missing skills.
       - Write each step on a new line starting with "Step 1:", "Step 2:", etc.

    Return ONLY a valid JSON object. Do not add any markdown formatting (like ```json) or extra text.
    Format exactly like this:
    {{
        "current_skills": ["Technical Skill 1", "Technical Skill 2"],
        "missing_skills": ["Missing Skill 1", "Missing Skill 2"],
        "roadmap": "Step 1: Learn the basics of ...\\nStep 2: Master ...\\nStep 3: Build projects using ..."
    }}
    """

    try:
        api_key = os.getenv('OPENROUTER_API_KEY')
        model_name = os.getenv('OPENROUTER_MODEL', 'openrouter/free')

        if not api_key:
            return jsonify({"error": "OpenRouter API Key missing in .env file"}), 500

        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:5173",
                "X-Title": "CareerMate AI"
            },
            json={
                "model": model_name,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.2 # कमी टेम्परेचर म्हणजे AI अधिक अचूक आणि प्रॉम्प्टला चिकटून राहील
            },
            timeout=120 # AI ला उत्तर द्यायला जास्त वेळ (२ मिनिटे)
        )

        ai_data = response.json()

        if 'error' in ai_data:
            print("OPENROUTER API ERROR:", ai_data['error'])
            return jsonify({"error": f"AI Error: {ai_data['error'].get('message', 'Unknown error')}"}), 500

        if 'choices' not in ai_data:
            print("INVALID AI RESPONSE:", ai_data)
            return jsonify({"error": "Invalid response from AI"}), 500

        ai_content = ai_data['choices'][0]['message']['content']

        # JSON स्वच्छ करा
        ai_content = ai_content.replace('```json', '').replace('```', '').strip()

        # फक्त पहिला '{' आणि शेवटचा '}' शोधून काढा
        start_idx = ai_content.find('{')
        end_idx = ai_content.rfind('}') + 1
        if start_idx != -1 and end_idx != -1:
            ai_content = ai_content[start_idx:end_idx]

        result = json.loads(ai_content)

        return jsonify(result)

    except json.JSONDecodeError:
        print("AI ने योग्य JSON दिले नाही:", ai_content)
        return jsonify({"error": "AI returned invalid JSON format. Please try again."}), 500
    except Exception as e:
        print("AI ERROR:", str(e))
        return jsonify({"error": f"Server Error: {str(e)}"}), 500
