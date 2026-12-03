import requests
import os
import json
import re
from dotenv import load_dotenv

load_dotenv()

def extract_json_from_text(text):
    try:
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```', '', text)
        start = text.find('{')
        end = text.rfind('}')
        if start != -1 and end != -1:
            json_str = text[start:end+1]
            return json.loads(json_str)
        return None
    except Exception as e:
        print("JSON Parsing Error:", e)
        return None

def analyze_resume_with_ai(resume_text):
    api_key = os.getenv('OPENROUTER_API_KEY')
    if not api_key or api_key == "your_actual_api_key_here":
        return {"error": "API Key missing", "details": "Please configure your OpenRouter API Key in .env"}

    prompt = f"""
    Analyze the following resume text and provide a JSON response.
    Format the JSON exactly like this:
    {{
      "score": 85,
      "summary": "Brief summary of the candidate.",
      "detected_skills": ["Python", "React", "SQL"],
      "missing_skills": ["Docker", "AWS"],
      "strengths": ["Strong backend skills", "Good projects"],
      "suggestions": ["Add more metrics to projects", "Learn cloud deployment"]
    }}

    Resume Text:
    {resume_text}
    """

    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            data=json.dumps({
                "model": os.getenv('OPENROUTER_MODEL', 'mistralai/mistral-7b-instruct:free'),
                "messages": [{"role": "user", "content": prompt}]
            }),
            timeout=20
        )

        if response.status_code != 200:
            return {"error": "AI API failed", "details": f"Status {response.status_code}: {response.text}"}

        result = response.json()
        content = result['choices'][0]['message']['content']

        parsed_data = extract_json_from_text(content)

        if parsed_data:
            parsed_data['detected_skills'] = parsed_data.get('detected_skills', [])
            parsed_data['missing_skills'] = parsed_data.get('missing_skills', [])
            parsed_data['suggestions'] = parsed_data.get('suggestions', [])
            parsed_data['strengths'] = parsed_data.get('strengths', [])
            parsed_data['summary'] = parsed_data.get('summary', "No summary provided.")
            parsed_data['score'] = parsed_data.get('score', 0)
            return parsed_data
        else:
            return {"error": "AI returned invalid JSON", "details": content}

    except Exception as e:
        return {"error": "AI Exception", "details": str(e)}


def get_interview_feedback(question, answer):
    api_key = os.getenv('OPENROUTER_API_KEY')

    prompt = f"""
    You are an expert technical interviewer.
    Question asked: {question}
    Candidate's Answer: {answer}

    Evaluate the answer and provide a JSON response with:
    {{
        "score": (a number between 0 and 100),
        "feedback": "Specific feedback on what was good and what was missing.",
        "improvement": "Actionable advice to improve the answer."
    }}
    Return ONLY the JSON, no markdown formatting.
    """

    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            data=json.dumps({
                "model": os.getenv('OPENROUTER_MODEL', 'mistralai/mistral-7b-instruct:free'),
                "messages": [{"role": "user", "content": prompt}]
            }),
            timeout=15
        )

        if response.status_code != 200:
            raise Exception(f"API Error {response.status_code}")

        result_text = response.json()['choices'][0]['message']['content']
        parsed_data = extract_json_from_text(result_text)

        if parsed_data:
            parsed_data['score'] = parsed_data.get('score', 0)
            parsed_data['feedback'] = parsed_data.get('feedback', "No feedback available.")
            parsed_data['improvement'] = parsed_data.get('improvement', "Try to be more specific.")
            return parsed_data
        else:
            raise Exception("Failed to parse JSON")

    except Exception as e:
        print("Interview AI Exception:", e)
        return {
            "score": 70,
            "feedback": "Good attempt. (AI offline - fallback feedback)",
            "improvement": "Be more specific and use examples."
        }
