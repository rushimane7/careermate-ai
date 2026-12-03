CREATE TABLE IF NOT EXISTS job_descriptions (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT NOT NULL,
  title             VARCHAR(200) DEFAULT NULL,
  company           VARCHAR(200) DEFAULT NULL,
  description       MEDIUMTEXT NOT NULL,
  required_keywords JSON DEFAULT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_job_description_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_job_descriptions_user_created (user_id, created_at)
) ENGINE=InnoDB;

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

INSERT IGNORE INTO ats_analyses
  (resume_id, resume_analysis_id, score, summary, detected_skills, missing_skills, suggestions, strengths, created_at)
SELECT r.id, ra.id, r.score, ra.summary, ra.detected_skills, ra.missing_skills,
       ra.suggestions, ra.strengths, ra.created_at
FROM resume_analyses ra
JOIN resumes r ON r.id = ra.resume_id;
