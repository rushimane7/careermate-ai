from flask import Blueprint, request, jsonify
import jwt
import os
import json
import time
import requests

coding_bp = Blueprint('coding', __name__)

def get_user_id(req):
    auth = req.headers.get('Authorization')
    if not auth: return None
    try:
        token = auth.split(" ")[1]
        return jwt.decode(token, os.getenv('JWT_SECRET'), algorithms=["HS256"])['user_id']
    except:
        return None

@coding_bp.route('/problems', methods=['GET', 'OPTIONS'])
def get_problems():
    if request.method == 'OPTIONS': return jsonify({}), 200

    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    role = request.args.get('role', 'Frontend Developer')

    try:
        api_key = os.getenv('OPENROUTER_API_KEY')
        model_name = os.getenv('OPENROUTER_MODEL', 'mistralai/mistral-7b-instruct:free')
        if not api_key:
            raise Exception("API Key missing")

        prompt = f"""
        You are an expert technical interviewer for the role of: {role}.
        Generate exactly 3 coding problems (1 Easy, 1 Medium, 1 Hard).
        Use the most relevant programming languages for this role (e.g., Frontend -> JavaScript, Backend -> Python/Java, Data Scientist -> Python).

        Return ONLY a JSON array of objects. Format:
        [
            {{"title": "Problem Title", "description": "...", "difficulty": "Easy", "language": "JavaScript", "input_format": "...", "output_format": "...", "examples": "...", "test_cases": [{{"input": "...", "output": "..."}}]}},
            {{"title": "Medium Problem", "description": "...", "difficulty": "Medium", "language": "Python", ...}},
            {{"title": "Hard Problem", "description": "...", "difficulty": "Hard", "language": "Java", ...}}
        ]
        """

        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"model": model_name, "messages": [{"role": "user", "content": prompt}], "temperature": 0.2},
            timeout=45
        )

        if response.status_code != 200:
            raise Exception(f"API Error: {response.status_code}")

        ai_content = response.json()['choices'][0]['message']['content']
        ai_content = ai_content.replace('```json', '').replace('```', '').strip()
        start_idx = ai_content.find('[')
        end_idx = ai_content.rfind(']') + 1
        if start_idx != -1 and end_idx != -1:
            ai_content = ai_content[start_idx:end_idx]

        problems = json.loads(ai_content)
        return jsonify(problems), 200

    except Exception as e:
        print("AI Error (Generating Problems), using fallback:", e)
        fallback = [
            {"title": "Two Sum", "description": "Find two numbers that add up to a target.", "difficulty": "Easy", "language": "JavaScript", "input_format": "nums = [2,7,11,15], target = 9", "output_format": "[0,1]", "examples": "Input: [2,7,11,15], 9\nOutput: [0,1]", "test_cases": [{"input": "2 7 11 15\n9", "output": "0 1"}]},
            {"title": "Reverse String", "description": "Reverse a string in-place.", "difficulty": "Medium", "language": "Python", "input_format": "s = ['h','e','l','l','o']", "output_format": "['o','l','l','e','h']", "examples": "Input: hello\nOutput: olleh", "test_cases": [{"input": "hello", "output": "olleh"}]},
            {"title": "Valid Parentheses", "description": "Check if brackets are valid.", "difficulty": "Hard", "language": "Java", "input_format": "s = '()[]{}'", "output_format": "true", "examples": "Input: ()[]{}\nOutput: true", "test_cases": [{"input": "()[]{}", "output": "true"}]}
        ]
        return jsonify(fallback), 200

@coding_bp.route('/submit', methods=['POST', 'OPTIONS'])
def submit_code():
    if request.method == 'OPTIONS': return jsonify({}), 200
    user_id = get_user_id(request)
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()
    problem_title = data.get('problem_title')
    code = data.get('code')
    language = data.get('language', 'python')

    if not problem_title or not code:
        return jsonify({"error": "Problem title and code are required"}), 400

    # TODO: Docker सँडबॉक्स लॉजिक येथे ॲड करा
    return jsonify({
        "status": "Accepted",
        "execution_time": 0.5,
        "score": 100,
        "message": "Code executed successfully (mock)."
    }), 200
