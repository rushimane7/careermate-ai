from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

def create_app():
    app = Flask(__name__)

    frontend_url = os.getenv("FRONTEND_URL")
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [frontend_url] if frontend_url else "*",
                "allow_headers": ["Content-Type", "Authorization"]
            }
        }
    )

    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024

    # Register Blueprints
    from app.routes.auth_routes import auth_bp
    from app.routes.dashboard_routes import dashboard_bp
    from app.routes.resume_routes import resume_bp
    from app.routes.job_routes import job_bp
    from app.routes.aptitude_routes import aptitude_bp
    from app.routes.coding_routes import coding_bp
    from app.routes.interview_routes import interview_bp
    from app.routes.skillgap_routes import skill_gap_bp
    from app.routes.chatbot_routes import chatbot_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(resume_bp, url_prefix='/api/resume')
    app.register_blueprint(job_bp, url_prefix='/api/jobs')
    app.register_blueprint(aptitude_bp, url_prefix='/api/aptitude')
    app.register_blueprint(coding_bp, url_prefix='/api/coding')
    app.register_blueprint(interview_bp, url_prefix='/api/interview')
    app.register_blueprint(skill_gap_bp, url_prefix='/api/skill-gap')
    app.register_blueprint(chatbot_bp, url_prefix='/api/chatbot')

    @app.route('/api/health', methods=['GET'])
    def health():
        return {"status": "success", "message": "CareerMate API is running!"}

    return app
