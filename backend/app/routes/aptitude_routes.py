from flask import Blueprint, request, jsonify
import requests
import os
import json
import time

aptitude_bp = Blueprint('aptitude', __name__)

@aptitude_bp.route('/generate', methods=['POST', 'OPTIONS'])
def generate_aptitude_questions():
    if request.method == 'OPTIONS': return jsonify({}), 200

    data = request.get_json()
    category = data.get('category', 'Quantitative')
    difficulty = data.get('difficulty', 'Easy')

    api_key = os.getenv('OPENROUTER_API_KEY')
    model_name = os.getenv('OPENROUTER_MODEL', 'openrouter/free')

    if not api_key:
        return jsonify({"error": "OpenRouter API Key missing"}), 500

    # ✅ AI साठी अधिक कठोर प्रॉम्प्ट: १० प्रश्न आणि योग्य JSON
    prompt = f"""
    You are an expert aptitude test creator.
    Generate exactly 10 multiple-choice questions for the category: {category}.
    The difficulty level MUST be: {difficulty}.

    Instructions for Difficulty:
    - Easy: Basic concepts, direct formula application.
    - Medium: Moderate calculations, logical reasoning.
    - Hard: Complex calculations, advanced logic, tricky questions.

    VERY IMPORTANT:
    - Return ONLY a valid JSON array of objects. Do not write any other text, markdown, or code blocks.
    - Each object MUST have exactly these keys: "question", "options" (array of 4 strings), "correctAnswer" (string).
    - Do NOT include any extra keys.

    Example format:
    [
        {{
            "question": "What is 15% of 200?",
            "options": ["20", "30", "40", "50"],
            "correctAnswer": "30"
        }},
        ...
    ]
    """

    # ✅ Retry Logic: जर AI फेल झाला तर ३ वेळा प्रयत्न करा
    max_retries = 3
    for attempt in range(max_retries):
        try:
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
                    "temperature": 0.3
                },
                timeout=90
            )

            ai_data = response.json()

            if 'error' in ai_data:
                print(f"AI ERROR (Attempt {attempt+1}):", ai_data['error'])
                time.sleep(2)
                continue

            if 'choices' not in ai_data or len(ai_data['choices']) == 0:
                print(f"INVALID AI RESPONSE (Attempt {attempt+1})")
                time.sleep(2)
                continue

            ai_content = ai_data['choices'][0]['message']['content']

            if not ai_content:
                print(f"EMPTY AI RESPONSE (Attempt {attempt+1})")
                time.sleep(2)
                continue

            # JSON स्वच्छ करा
            ai_content = ai_content.replace('```json', '').replace('```', '').strip()
            start_idx = ai_content.find('[')
            end_idx = ai_content.rfind(']') + 1
            if start_idx != -1 and end_idx != -1:
                ai_content = ai_content[start_idx:end_idx]

            questions = json.loads(ai_content)

            # ✅ प्रश्नांची संख्या तपासा (किमान १० असावेत)
            if not isinstance(questions, list) or len(questions) < 10:
                print(f"LESS QUESTIONS (Attempt {attempt+1})")
                time.sleep(2)
                continue

            # ✅ प्रत्येक प्रश्नाची रचना तपासा
            valid = True
            for q in questions:
                if not all(k in q for k in ('question', 'options', 'correctAnswer')):
                    valid = False
                    break
                if not isinstance(q['options'], list) or len(q['options']) != 4:
                    valid = False
                    break

            if not valid:
                print(f"INVALID QUESTION FORMAT (Attempt {attempt+1})")
                time.sleep(2)
                continue

            return jsonify({"questions": questions}), 200

        except Exception as e:
            print(f"EXCEPTION (Attempt {attempt+1}):", e)
            time.sleep(2)
            continue

    # 🛑 जर ३ वेळा प्रयत्न करूनही फेल झाले तर Fallback (१० प्रश्न)
    print("ALL RETRIES FAILED. USING FALLBACK.")
    fallback_questions = [
        {"question": "If a train travels 60 km in 1 hour, what is its speed?", "options": ["30 km/h", "60 km/h", "90 km/h", "120 km/h"], "correctAnswer": "60 km/h"},
        {"question": "Find the next number in the series: 2, 4, 8, 16, ?", "options": ["20", "24", "32", "64"], "correctAnswer": "32"},
        {"question": "Which word is a synonym for 'Happy'?", "options": ["Sad", "Joyful", "Angry", "Tired"], "correctAnswer": "Joyful"},
        {"question": "Solve: 12 + 8 x 2 = ?", "options": ["40", "28", "20", "32"], "correctAnswer": "28"},
        {"question": "Complete the analogy: Dog is to Bark as Cat is to ?", "options": ["Meow", "Roar", "Moo", "Quack"], "correctAnswer": "Meow"},
        {"question": "What is 25% of 400?", "options": ["50", "75", "100", "125"], "correctAnswer": "100"},
        {"question": "Find the odd one out: 3, 5, 7, 9, 11", "options": ["3", "5", "7", "9"], "correctAnswer": "9"},
        {"question": "If A = 1, B = 2, C = 3, what is D + E?", "options": ["7", "8", "9", "10"], "correctAnswer": "9"},
        {"question": "A man buys a pen for Rs. 10 and sells for Rs. 15. Profit %?", "options": ["25%", "50%", "75%", "100%"], "correctAnswer": "50%"},
        {"question": "Which word is opposite of 'Ancient'?", "options": ["Old", "Modern", "Historic", "Antique"], "correctAnswer": "Modern"}
    ]
    return jsonify({"questions": fallback_questions}), 200
