import unittest
from unittest.mock import Mock, patch

from app import create_app
from app.routes import auth_routes


class RegistrationPhoneTests(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def test_registration_rejects_non_ten_digit_phone_numbers(self):
        invalid_phones = (
            "123456789",
            "12345678901",
            "12345abc90",
            "12345-7890",
            "１２３４５６７８９０"
        )

        with patch.object(auth_routes, "get_db_connection") as get_connection:
            for phone in invalid_phones:
                response = self.client.post(
                    "/api/auth/register",
                    json={
                        "name": "Test User",
                        "email": "test@example.com",
                        "password": "valid-password",
                        "phone": phone
                    }
                )
                self.assertEqual(response.status_code, 400, phone)

        get_connection.assert_not_called()

    def test_registration_saves_valid_phone_to_user_profile(self):
        cursor = Mock()
        cursor.fetchone.return_value = None
        cursor.lastrowid = 42
        connection = Mock()
        connection.cursor.return_value = cursor

        with patch.object(auth_routes, "get_db_connection", return_value=connection):
            response = self.client.post(
                "/api/auth/register",
                json={
                    "name": "Test User",
                    "email": "test@example.com",
                    "password": "valid-password",
                    "phone": "9876543210"
                }
            )

        self.assertEqual(response.status_code, 201)
        profile_insert = next(
            call for call in cursor.execute.call_args_list
            if "INSERT INTO user_profiles" in call.args[0]
        )
        self.assertEqual(profile_insert.args[1], (42, "9876543210"))
        connection.commit.assert_called_once()
        connection.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
