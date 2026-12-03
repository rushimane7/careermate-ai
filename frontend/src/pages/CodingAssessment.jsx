import { useState, useEffect } from 'react';
import { getProblems, submitCode } from '../services/coding.service';
import { Card, Button, Row, Col, Form, Spinner, Badge, ListGroup } from 'react-bootstrap';
import { Play, Code, FileCode } from 'lucide-react';
import Editor from '@monaco-editor/react';

export default function CodingAssessment() {
  const [problems, setProblems] = useState([]);
  const [activeProblem, setActiveProblem] = useState(null);
  const [code, setCode] = useState('// Write your code here');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState(null);

  const [selectedRole, setSelectedRole] = useState('Frontend Developer');
  const [selectedPhase, setSelectedPhase] = useState('Easy');

  // रोल बदलल्यावर AI कडून प्रश्न आणा
  useEffect(() => {
    setLoading(true);
    setActiveProblem(null);
    setProblems([]); // जुने प्रश्न साफ करा

    getProblems(selectedRole).then(data => {
      setProblems(data);
    }).catch(err => {
      console.error("Failed to load problems", err);
    }).finally(() => {
      setLoading(false);
    });
  }, [selectedRole]);

  const handleSelectProblem = (problem) => {
    setActiveProblem(problem);

    // प्रश्नाच्या भाषेनुसार एडिटरची भाषा सेट करा
    const probLang = problem.language ? problem.language.toLowerCase() : 'javascript';
    let editorLang = 'javascript';
    if (probLang.includes('python')) editorLang = 'python';
    else if (probLang.includes('java')) editorLang = 'java';
    else if (probLang.includes('c++')) editorLang = 'cpp';

    setLanguage(editorLang);

    // डिफॉल्ट कोड सेट करा
    if (editorLang === 'python') setCode('def solve():\n    # Write your code here\n    pass');
    else if (editorLang === 'cpp') setCode('#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}');
    else if (editorLang === 'java') setCode('public class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}');
    else setCode('// Write your code here');

    setOutput(null);
  };

  const handleRunCode = async () => {
    if (!activeProblem) return;
    setLoading(true);
    setOutput(null);

    try {
      const result = await submitCode(activeProblem.title, code, language);
      setOutput(result);
    } catch (err) {
      setOutput({ status: 'Error', message: err.response?.data?.error || 'Server error' });
    } finally {
      setLoading(false);
    }
  };

  // ✅ फेजनुसार प्रश्न फिल्टर करा (Case-Insensitive)
  const filteredProblems = problems.filter(
    (p) => p.difficulty && p.difficulty.toLowerCase() === selectedPhase.toLowerCase()
  );

  return (
    <div className="coding-assessment-page">
      <Row className="coding-assessment-layout g-3">
        <Col md={3} className="coding-problem-column">
          <Card className="coding-problem-card">
            <Card.Body>
              <div className="coding-problem-bank-heading">
                <span><FileCode size={18} /></span>
                <h2>Problem Bank</h2>
              </div>

              <Form.Select
                className="coding-role-select mb-3"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="AI/ML Engineer">AI/ML Engineer</option>
                <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
                <option value="Android Developer">Android Developer</option>
                <option value="iOS Developer">iOS Developer</option>
              </Form.Select>

              <Form.Select
                className="mb-4"
                value={selectedPhase}
                onChange={(e) => {
                  setSelectedPhase(e.target.value);
                  setActiveProblem(null);
                }}
                style={{ fontWeight: 'bold', color: selectedPhase === 'Easy' ? 'green' : selectedPhase === 'Medium' ? 'orange' : 'red' }}
              >
                <option value="Easy">🟢 Easy Phase</option>
                <option value="Medium">🟡 Medium Phase</option>
                <option value="Hard">🔴 Hard Phase</option>
              </Form.Select>

              {loading ? (
                <div className="text-center mt-3"><Spinner animation="border" size="sm" /> Fetching...</div>
              ) : (
                <ListGroup variant="flush" className="coding-problem-list">
                  {filteredProblems.length > 0 ? (
                    filteredProblems.map((p, idx) => (
                      <ListGroup.Item
                        key={idx} action onClick={() => handleSelectProblem(p)}
                        className={`coding-problem-item ${activeProblem?.title === p.title ? 'active' : ''}`}
                      >
                        <div className="d-flex justify-content-between align-items-center w-100">
                          <span className="coding-problem-title">{p.title}</span>
                          <Badge className={`coding-difficulty ${p.difficulty.toLowerCase()}`}>{p.language}</Badge>
                        </div>
                      </ListGroup.Item>
                    ))
                  ) : (
                    <p className="coding-no-problems text-muted text-center mt-3">
                      या फेजमध्ये कोणतेही प्रॉब्लेम्स नाहीत.
                    </p>
                  )}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={9} className="coding-workspace-column">
          {activeProblem ? (
            <Card className="coding-workspace-card">
              <Card.Header className="coding-problem-description">
                <div className="d-flex justify-content-between align-items-start">
                  <h2>{activeProblem.title}</h2>
                  <Badge bg="primary" className="fs-6">{activeProblem.language}</Badge>
                </div>
                <p>{activeProblem.description}</p>
                {activeProblem.examples && (
                  <div className="coding-example">
                    <strong>Example</strong>
                    <pre>{activeProblem.examples}</pre>
                  </div>
                )}
              </Card.Header>

              <div className="coding-editor-toolbar">
                <div className="coding-editor-language">
                  <Code size={16} />
                  <span>{activeProblem.language} Editor</span>
                </div>
                <div className="coding-editor-actions">
                  <Form.Select size="sm" value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python 3</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                  </Form.Select>
                  <Button className="coding-run-button" onClick={handleRunCode} disabled={loading}>
                    {loading ? <Spinner size="sm" /> : <Play size={16} />} Run &amp; Submit
                  </Button>
                </div>
              </div>

              <div className="coding-editor-wrapper">
                <Editor
                  height="100%"
                  language={language}
                  theme="vs-dark"
                  value={code}
                  onChange={(val) => setCode(val)}
                  options={{ minimap: { enabled: false }, fontSize: 16, padding: { top: 20 } }}
                />
              </div>

              {output && (
                <div className="coding-output-panel">
                  <div className="coding-output-heading">
                    <strong>Output</strong>
                    <Badge className={`coding-output-status ${output.status === 'Accepted' ? 'accepted' : 'failed'}`}>
                      {output.status}
                    </Badge>
                    {output.execution_time && <small>({output.execution_time}s)</small>}
                  </div>
                  {output.message && <div className="coding-output-error">{output.message}</div>}
                  {output.status === 'Accepted' && (
                    <div className="coding-output-success">✅ All test cases passed! Score: {output.score}/100</div>
                  )}
                </div>
              )}
            </Card>
          ) : (
            <div className="coding-empty-state">
              <span><Code size={30} /></span>
              <h2>Select a problem from the bank to start coding.</h2>
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
}
