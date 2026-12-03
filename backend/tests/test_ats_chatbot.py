import io
import unittest
from unittest.mock import Mock, patch

from app import create_app
from app.routes import chatbot_routes
from app.routes import resume_routes
from app.services import ai_service
from app.services.ats_context_service import (
    get_missing_report_reply,
    is_resume_ats_question,
    load_user_career_context
)


class AtsContextServiceTests(unittest.TestCase):
    def test_latest_report_context_includes_report_keywords_and_profile(self):
        cursor = Mock()
        cursor.fetchone.side_effect = [
            {
                "id": 31,
                "score": 72,
                "summary": "Backend experience is clear.",
                "detected_skills": '["Python"]',
                "missing_skills": '["AWS"]',
                "suggestions": '["Add measurable impact."]',
                "strengths": '["API development"]',
                "file_name": "resume.pdf",
                "job_title": "Backend Developer",
                "job_company": "Example Co",
                "job_description": "Build Python services.",
                "required_keywords": '["Python", "AWS"]'
            },
            {"target_role": "Backend Developer", "experience_level": "1-3y"}
        ]
        cursor.fetchall.side_effect = [
            [{"name": "Python", "proficiency": "advanced"}],
            [
                {"keyword": "Python", "status": "present"},
                {"keyword": "AWS", "status": "missing"}
            ]
        ]

        context = load_user_career_context(cursor, 17)

        self.assertEqual(context["report"]["score"], 72)
        self.assertEqual(context["report"]["keywords"][1]["keyword"], "AWS")
        self.assertEqual(context["report"]["job_description"]["required_keywords"], ["Python", "AWS"])
        self.assertEqual(context["profile"]["target_role"], "Backend Developer")
        report_query = cursor.execute.call_args_list[0]
        self.assertIn("WHERE r.user_id = %s", report_query.args[0])
        self.assertEqual(report_query.args[1], (17,))

    def test_legacy_report_keywords_are_used_when_keyword_rows_are_empty(self):
        cursor = Mock()
        cursor.fetchone.side_effect = [
            {
                "id": 31,
                "detected_skills": '["Python"]',
                "missing_skills": '["AWS"]',
                "file_name": "resume.pdf"
            },
            None
        ]
        cursor.fetchall.side_effect = [[], []]

        context = load_user_career_context(cursor, 17)

        self.assertEqual(
            context["report"]["keywords"],
            [
                {"keyword": "Python", "status": "present"},
                {"keyword": "AWS", "status": "missing"}
            ]
        )

    def test_resume_questions_are_detected_in_english_and_marathi(self):
        self.assertTrue(is_resume_ats_question("Which keywords are missing from my resume?"))
        self.assertTrue(is_resume_ats_question("माझ्या रेझ्युमेमध्ये कोणत्या सुधारणा हव्यात?"))
        self.assertTrue(is_resume_ats_question("What is my CV score?"))

    def test_unavailable_report_reply_does_not_claim_analysis(self):
        reply = get_missing_report_reply("Analyze my latest ATS report", False)

        self.assertIn("no resume or ATS report is available", reply)
        self.assertIn("Upload a PDF", reply)

    def test_ai_failure_does_not_return_a_fabricated_resume_report(self):
        response = Mock(status_code=503, text="Unavailable")

        with patch.object(ai_service.requests, "post", return_value=response):
            with self.assertRaises(Exception):
                ai_service.analyze_resume_with_ai("Resume content")


class AtsChatbotRouteTests(unittest.TestCase):
    def test_resume_question_without_report_skips_ai_provider(self):
        app = create_app()
        cursor = Mock()
        cursor.fetchone.side_effect = [
            {"id": 12},
            {"name": "Sam"},
            None,
            None,
            None
        ]
        cursor.fetchall.return_value = []
        connection = Mock()
        connection.cursor.return_value = cursor

        with patch.object(chatbot_routes, "get_user_id", return_value=7), \
                patch.object(chatbot_routes, "get_db_connection", return_value=connection), \
                patch.object(chatbot_routes.requests, "post") as provider_request:
            response = app.test_client().post(
                "/api/chatbot/message",
                json={"session_id": 12, "message": "Analyze my latest ATS report"}
            )

        self.assertEqual(response.status_code, 200)
        self.assertIn("no resume or ATS report is available", response.get_json()["reply"])
        provider_request.assert_not_called()
        connection.commit.assert_called_once()
        connection.close.assert_called_once()

    def test_latest_ats_data_is_passed_to_chatbot_model(self):
        app = create_app()
        cursor = Mock()
        cursor.fetchone.side_effect = [
            {"id": 12},
            {"name": "Sam"},
            {
                "id": 31,
                "score": 72,
                "summary": "Backend experience is clear.",
                "detected_skills": '["Python"]',
                "missing_skills": '["AWS"]',
                "suggestions": '["Add AWS project experience."]',
                "strengths": '["API development"]',
                "file_name": "resume.pdf",
                "job_title": "Backend Developer",
                "job_company": "Example Co",
                "job_description": "Build Python services.",
                "required_keywords": '["Python", "AWS"]'
            },
            {"target_role": "Backend Developer", "experience_level": "1-3y"}
        ]
        cursor.fetchall.side_effect = [
            [{"name": "Python", "proficiency": "advanced"}],
            [{"keyword": "AWS", "status": "missing"}],
            [{"sender": "user", "message": "Which keywords are missing from my resume?"}]
        ]
        connection = Mock()
        connection.cursor.return_value = cursor
        provider_response = Mock(
            status_code=200,
            json=Mock(return_value={
                "choices": [{"message": {"content": "Your report flags AWS as missing."}}],
                "usage": {"total_tokens": 12}
            })
        )

        with patch.object(chatbot_routes, "get_user_id", return_value=7), \
                patch.object(chatbot_routes, "get_db_connection", return_value=connection), \
                patch.object(chatbot_routes.requests, "post", return_value=provider_response) as provider_request:
            response = app.test_client().post(
                "/api/chatbot/message",
                json={
                    "session_id": 12,
                    "message": "Which keywords are missing from my resume?"
                }
            )

        self.assertEqual(response.status_code, 200)
        payload = provider_request.call_args.kwargs["json"]
        system_message = payload["messages"][0]["content"]
        self.assertIn('"score": 72', system_message)
        self.assertIn('"keyword": "AWS"', system_message)
        self.assertIn("Build Python services.", system_message)
        self.assertIn("Which keywords are missing from my resume?", payload["messages"][-1]["content"])

    def test_resume_upload_saves_ats_report_and_target_job_description(self):
        class RecordingCursor:
            def __init__(self):
                self.queries = []
                self.lastrowid = 0

            def execute(self, query, params=()):
                self.queries.append((query, params))
                if query.lstrip().upper().startswith("INSERT"):
                    self.lastrowid += 1

        app = create_app()
        cursor = RecordingCursor()
        connection = Mock()
        connection.cursor.return_value = cursor
        analysis = {
            "score": 78,
            "summary": "Strong Python background.",
            "detected_skills": ["Python"],
            "missing_skills": ["AWS"],
            "suggestions": ["Add AWS project experience."],
            "strengths": ["API development"]
        }

        with patch.object(resume_routes, "get_user_id", return_value=7), \
                patch.object(resume_routes, "extract_text_from_pdf", return_value="Resume text " * 10), \
                patch.object(resume_routes, "analyze_resume_with_ai", return_value=analysis) as analyze, \
                patch.object(resume_routes, "get_db_connection", return_value=connection):
            response = app.test_client().post(
                "/api/resume/upload",
                data={
                    "file": (io.BytesIO(b"%PDF test"), "resume.pdf"),
                    "job_description": "Build Python services and deploy them on AWS."
                },
                content_type="multipart/form-data"
            )

        self.assertEqual(response.status_code, 200)
        analyze.assert_called_once_with("Resume text " * 10, "Build Python services and deploy them on AWS.")
        ats_insert = next(
            params for query, params in cursor.queries
            if "INSERT INTO ats_analyses" in query
        )
        self.assertEqual(ats_insert[:3], (2, 3, 1))
        keyword_inserts = [
            params for query, params in cursor.queries
            if "INSERT IGNORE INTO ats_keywords" in query
        ]
        self.assertEqual(keyword_inserts, [(4, "Python", "present"), (4, "AWS", "missing")])
        connection.commit.assert_called_once()
        connection.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
