import json
import re


def decode_json_list(value):
    if isinstance(value, list):
        return value
    if not value:
        return []
    try:
        decoded = json.loads(value)
    except (TypeError, json.JSONDecodeError):
        return []
    return decoded if isinstance(decoded, list) else []


def load_user_career_context(cursor, user_id):
    cursor.execute(
        """
        SELECT aa.id, aa.score, aa.summary, aa.detected_skills, aa.missing_skills,
               aa.suggestions, aa.strengths, r.file_name,
               jd.title AS job_title, jd.company AS job_company,
               jd.description AS job_description, jd.required_keywords
        FROM ats_analyses aa
        JOIN resumes r ON r.id = aa.resume_id
        LEFT JOIN job_descriptions jd
          ON jd.id = aa.job_description_id AND jd.user_id = r.user_id
        WHERE r.user_id = %s
        ORDER BY aa.created_at DESC, aa.id DESC
        LIMIT 1
        """,
        (user_id,)
    )
    analysis = cursor.fetchone()

    cursor.execute(
        "SELECT headline, target_role, experience_level FROM user_profiles WHERE user_id = %s",
        (user_id,)
    )
    profile = cursor.fetchone()

    cursor.execute(
        """
        SELECT s.name, us.proficiency
        FROM user_skills us
        JOIN skills s ON s.id = us.skill_id
        WHERE us.user_id = %s
        ORDER BY s.name
        """,
        (user_id,)
    )
    user_skills = cursor.fetchall()

    if not analysis:
        cursor.execute("SELECT id FROM resumes WHERE user_id = %s LIMIT 1", (user_id,))
        return {
            "has_resume": cursor.fetchone() is not None,
            "report": None,
            "profile": profile,
            "user_skills": user_skills
        }

    cursor.execute(
        "SELECT keyword, status FROM ats_keywords WHERE ats_analysis_id = %s ORDER BY status, keyword",
        (analysis["id"],)
    )
    keywords = cursor.fetchall()
    if not keywords:
        keywords = [
            {"keyword": keyword, "status": status}
            for status, field in (
                ("present", "detected_skills"),
                ("missing", "missing_skills")
            )
            for keyword in decode_json_list(analysis.get(field))
            if isinstance(keyword, str) and keyword.strip()
        ]

    job_description = None
    if analysis.get("job_description"):
        job_description = {
            "title": analysis.get("job_title"),
            "company": analysis.get("job_company"),
            "description": analysis["job_description"],
            "required_keywords": decode_json_list(analysis.get("required_keywords"))
        }

    return {
        "has_resume": True,
        "profile": profile,
        "user_skills": user_skills,
        "report": {
            "resume_file": analysis.get("file_name"),
            "score": analysis.get("score"),
            "summary": analysis.get("summary"),
            "detected_skills": decode_json_list(analysis.get("detected_skills")),
            "missing_skills": decode_json_list(analysis.get("missing_skills")),
            "suggestions": decode_json_list(analysis.get("suggestions")),
            "strengths": decode_json_list(analysis.get("strengths")),
            "keywords": keywords,
            "job_description": job_description
        }
    }


def is_resume_ats_question(message):
    normalized = message.casefold()
    return (
        re.search(r"\b(?:resume|résumé|cv|ats|keywords?)\b", normalized) is not None
        or any(term in normalized for term in ("रेझ्युम", "रिझ्युम", "कीवर्ड", "स्कोअर"))
    )


def get_missing_report_reply(message, has_resume):
    is_marathi = re.search(r"[\u0900-\u097f]", message) is not None
    if is_marathi:
        if has_resume:
            return (
                "तुमचा resume उपलब्ध आहे, पण त्यासाठी जतन केलेला ATS report सापडला नाही. "
                "Resume Analyzer मधून resume पुन्हा analyze करा; report उपलब्ध झाल्यावरच "
                "मी त्याचा score किंवा keywords सांगू शकतो."
            )
        return (
            "तुमचा resume किंवा ATS report उपलब्ध नाही. Resume Analyzer मध्ये PDF resume "
            "अपलोड करून analysis पूर्ण करा; त्यानंतर मी तुमच्या report वर आधारित सूचना देईन."
        )
    if has_resume:
        return (
            "I found a resume, but there is no saved ATS report for it yet. Run it through "
            "Resume Analyzer first; I can discuss its score and keywords once a report exists."
        )
    return (
        "I can’t analyze or report on a resume because no resume or ATS report is available. "
        "Upload a PDF in Resume Analyzer first, then ask me again."
    )
