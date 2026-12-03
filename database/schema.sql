-- ============================================================
-- CareerMate AI - Full Database Schema
-- Database: careermate_ai
-- ============================================================

CREATE DATABASE IF NOT EXISTS careermate_ai
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE careermate_ai;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           ENUM('user','admin') NOT NULL DEFAULT 'user',
  avatar_url     VARCHAR(255) DEFAULT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. USER PROFILES (1:1 with users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  user_id            INT NOT NULL UNIQUE,
  headline           VARCHAR(200) DEFAULT NULL,
  bio                TEXT DEFAULT NULL,
  location           VARCHAR(100) DEFAULT NULL,
  phone              VARCHAR(20) DEFAULT NULL,
  target_role        VARCHAR(150) DEFAULT NULL,
  experience_level   ENUM('fresher','1-3y','3-5y','5y+') DEFAULT 'fresher',
  linkedin_url       VARCHAR(255) DEFAULT NULL,
  github_url         VARCHAR(255) DEFAULT NULL,
  portfolio_url      VARCHAR(255) DEFAULT NULL,
  created_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. SKILLS MASTER
CREATE TABLE IF NOT EXISTS skills (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  category   ENUM('technical','soft','tool','language') NOT NULL DEFAULT 'technical',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_skills_category (category)
) ENGINE=InnoDB;

-- 4. USER SKILLS (M:N)
CREATE TABLE IF NOT EXISTS user_skills (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  skill_id    INT NOT NULL,
  proficiency ENUM('beginner','intermediate','advanced','expert') NOT NULL DEFAULT 'beginner',
  UNIQUE KEY uk_user_skill (user_id, skill_id),
  CONSTRAINT fk_us_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_us_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. RESUMES
CREATE TABLE IF NOT EXISTS resumes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  file_name     VARCHAR(255) NOT NULL,
  file_path     VARCHAR(500) NOT NULL,
  file_size     INT NOT NULL,
  extracted_text MEDIUMTEXT DEFAULT NULL,
  score         INT DEFAULT NULL,
  status        ENUM('uploaded','parsed','analyzed','failed') NOT NULL DEFAULT 'uploaded',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_resume_user (user_id)
) ENGINE=InnoDB;

-- 6. RESUME ANALYSES
CREATE TABLE IF NOT EXISTS resume_analyses (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  resume_id       INT NOT NULL,
  detected_skills JSON DEFAULT NULL,
  missing_skills  JSON DEFAULT NULL,
  suggestions     JSON DEFAULT NULL,
  strengths       JSON DEFAULT NULL,
  summary         TEXT DEFAULT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. JOBS
CREATE TABLE IF NOT EXISTS jobs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  company       VARCHAR(200) NOT NULL,
  location      VARCHAR(150) DEFAULT NULL,
  job_type      ENUM('full-time','part-time','internship','contract','remote') DEFAULT 'full-time',
  description   TEXT DEFAULT NULL,
  required_skills JSON DEFAULT NULL,
  experience_min INT DEFAULT 0,
  salary_range  VARCHAR(100) DEFAULT NULL,
  source_url    VARCHAR(500) DEFAULT NULL,
  posted_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_jobs_title (title),
  INDEX idx_jobs_location (location)
) ENGINE=InnoDB;

-- 8. SAVED JOBS (M:N)
CREATE TABLE IF NOT EXISTS saved_jobs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  job_id     INT NOT NULL,
  match_score INT DEFAULT NULL,
  saved_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_job (user_id, job_id),
  CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_job  FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. JOB APPLICATIONS
CREATE TABLE IF NOT EXISTS job_applications (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  job_id       INT NOT NULL,
  status       ENUM('applied','interviewing','offered','rejected','withdrawn') NOT NULL DEFAULT 'applied',
  applied_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes        TEXT DEFAULT NULL,
  UNIQUE KEY uk_user_app (user_id, job_id),
  CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_job  FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. INTERVIEW SESSIONS
CREATE TABLE IF NOT EXISTS interview_sessions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  role_target   VARCHAR(150) NOT NULL,
  interview_type ENUM('technical','hr','mixed') NOT NULL DEFAULT 'mixed',
  total_score   INT DEFAULT NULL,
  status        ENUM('in-progress','completed','abandoned') NOT NULL DEFAULT 'in-progress',
  started_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at  TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_user (user_id)
) ENGINE=InnoDB;

-- 11. INTERVIEW QUESTIONS
CREATE TABLE IF NOT EXISTS interview_questions (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  session_id     INT NOT NULL,
  question_text  TEXT NOT NULL,
  question_type  ENUM('technical','hr') NOT NULL DEFAULT 'technical',
  user_answer    TEXT DEFAULT NULL,
  ai_feedback    TEXT DEFAULT NULL,
  score          INT DEFAULT NULL,
  answered_at    TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT fk_question_session FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
  INDEX idx_question_session (session_id)
) ENGINE=InnoDB;

-- 12. SKILL GAP ANALYSES
CREATE TABLE IF NOT EXISTS skill_gap_analyses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  target_role   VARCHAR(150) NOT NULL,
  current_skills JSON DEFAULT NULL,
  required_skills JSON DEFAULT NULL,
  missing_skills JSON DEFAULT NULL,
  learning_plan JSON DEFAULT NULL,
  progress      INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gap_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_gap_user (user_id)
) ENGINE=InnoDB;

-- 13. ACTIVITY LOG (for dashboard)
CREATE TABLE IF NOT EXISTS activity_log (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  activity_type VARCHAR(50) NOT NULL,
  description VARCHAR(500) DEFAULT NULL,
  metadata    JSON DEFAULT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_activity_user (user_id),
  INDEX idx_activity_created (created_at)
) ENGINE=InnoDB;

-- 14. JOB DESCRIPTIONS
CREATE TABLE IF NOT EXISTS job_descriptions (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  title            VARCHAR(200) DEFAULT NULL,
  company          VARCHAR(200) DEFAULT NULL,
  description      MEDIUMTEXT NOT NULL,
  required_keywords JSON DEFAULT NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_job_description_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_job_descriptions_user_created (user_id, created_at)
) ENGINE=InnoDB;

-- 15. ATS ANALYSES
CREATE TABLE IF NOT EXISTS ats_analyses (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  resume_id          INT NOT NULL,
  resume_analysis_id INT DEFAULT NULL,
  job_description_id INT DEFAULT NULL,
  score              INT DEFAULT NULL,
  summary            TEXT DEFAULT NULL,
  detected_skills    JSON DEFAULT NULL,
  missing_skills     JSON DEFAULT NULL,
  suggestions        JSON DEFAULT NULL,
  strengths          JSON DEFAULT NULL,
  created_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ats_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
  CONSTRAINT fk_ats_analysis_legacy_resume_analysis FOREIGN KEY (resume_analysis_id) REFERENCES resume_analyses(id) ON DELETE SET NULL,
  CONSTRAINT fk_ats_analysis_job_description FOREIGN KEY (job_description_id) REFERENCES job_descriptions(id) ON DELETE SET NULL,
  UNIQUE KEY uk_ats_analysis_resume_analysis (resume_analysis_id),
  INDEX idx_ats_analyses_resume_created (resume_id, created_at)
) ENGINE=InnoDB;

-- 16. ATS KEYWORDS
CREATE TABLE IF NOT EXISTS ats_keywords (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  ats_analysis_id INT NOT NULL,
  keyword         VARCHAR(150) NOT NULL,
  status          ENUM('present','missing') NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ats_keyword_analysis FOREIGN KEY (ats_analysis_id) REFERENCES ats_analyses(id) ON DELETE CASCADE,
  UNIQUE KEY uk_ats_analysis_keyword_status (ats_analysis_id, keyword, status),
  INDEX idx_ats_keywords_analysis_status (ats_analysis_id, status)
) ENGINE=InnoDB;
