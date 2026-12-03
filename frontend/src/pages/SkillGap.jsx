import { useState } from 'react';
import { Card, Button, Form, Badge, Spinner, Row, Col } from 'react-bootstrap';
import { CheckCircle, XCircle, BookOpen, Target, ArrowRight, Upload } from 'lucide-react';
import api from '../services/api';

export default function SkillGap() {
  const [targetRole, setTargetRole] = useState('Data Analyst');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('target_role', targetRole);
      if (file) formData.append('resume', file);

      const res = await api.post('/skill-gap/analyze', formData);
      setResult(res.data);
    } catch (error) {
      console.error("Error:", error);
      alert(error.response?.data?.error || "काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workspace-page skill-gap-page">
      <header className="app-page-heading">
        <h1>Skill Gap Analysis</h1>
        <p>Find the skills to focus on for your next career move.</p>
      </header>

      <Card className="skill-gap-form-card">
        <Card.Body>
          <div className="skill-gap-form-heading">
            <span className="skill-gap-form-icon"><Target size={20} /></span>
            <div>
              <h2>Plan your next step</h2>
              <p>Choose a target role and add your resume for a personalized skills comparison.</p>
            </div>
          </div>

          <Row className="g-4">
            <Col md={12}>
              <Form.Group>
                <Form.Label>Target Role</Form.Label>
                <Form.Select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                >
                  {/* ✅ सर्व प्रमुख रोल्सची यादी येथे ॲड केली आहे */}
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="AI/ML Engineer">AI/ML Engineer</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                  <option value="Cyber Security Analyst">Cyber Security Analyst</option>
                  <option value="Android Developer">Android Developer</option>
                  <option value="iOS Developer">iOS Developer</option>
                  <option value="Database Administrator">Database Administrator</option>
                  <option value="Software Tester / QA">Software Tester / QA</option>
                  <option value="Product Manager">Product Manager</option>
                  <option value="UI/UX Designer">UI/UX Designer</option>
                  <option value="Blockchain Developer">Blockchain Developer</option>
                  <option value="Game Developer">Game Developer</option>
                  <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={12}>
              <Form.Group>
                <Form.Label>Resume (PDF, optional)</Form.Label>
                <div className="skill-gap-file-control">
                  <Upload size={19} />
                  <Form.Control
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          <div className="skill-gap-analyze-action">
            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="skill-gap-analyze-button"
            >
              {loading ? <Spinner size="sm" /> : <ArrowRight size={18} />}
              {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Results Section */}
      {result && (
        <section className="skill-gap-results">
          <div className="skill-gap-results-heading">
            <div>
              <span>Your Results</span>
              <h2>Your path to <strong>{targetRole}</strong></h2>
              <p>Review your strengths and the skills to focus on next.</p>
            </div>
          </div>

          <Row className="g-4">
            <Col md={6}>
              <Card className="skill-gap-result-card h-100">
                <Card.Body>
                  <h3 className="skill-gap-section-title current">
                    <CheckCircle size={22} /> Current Skills
                  </h3>
                  <div className="d-flex flex-wrap gap-2">
                    {result.current_skills.map((skill, index) => (
                      <Badge
                        key={index}
                        className="skill-gap-tag current"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6}>
              <Card className="skill-gap-result-card h-100">
                <Card.Body>
                  <h3 className="skill-gap-section-title missing">
                    <XCircle size={22} /> Skills to Develop
                  </h3>
                  <div className="d-flex flex-wrap gap-2">
                    {result.missing_skills.map((skill, index) => (
                      <Badge
                        key={index}
                        className="skill-gap-tag missing"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={12}>
              <Card className="skill-gap-result-card">
                <Card.Body>
                  <h3 className="skill-gap-section-title roadmap">
                    <BookOpen size={22} /> Learning Roadmap
                  </h3>
                  <div className="skill-gap-roadmap">
                    {result.roadmap.split('\n').map((step, index) => (
                      <div key={index} className="mb-2">
                        {step}
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </section>
      )}
    </div>
  );
}
