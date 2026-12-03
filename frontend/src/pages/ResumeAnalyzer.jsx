import { useState } from 'react';
import { uploadResume } from '../services/resume.service';
import { Card, Button, Alert, Spinner, ListGroup } from 'react-bootstrap';
import { UploadCloud, CheckCircle, XCircle, FileText } from 'lucide-react';

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
    setError('');
  };

  const handleUpload = async () => {
    if (!file) return setError('Please select a PDF file first.');
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await uploadResume(file);
      setResult(data.analysis);
    } catch (err) {
      setError(err.error || 'Failed to analyze resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workspace-page resume-analyzer-page">
      <header className="app-page-heading">
        <h1>AI Resume Analyzer</h1>
        <p>Get a clear score and actionable feedback for your resume.</p>
      </header>

      {!result ? (
        <Card className="resume-upload-panel">
          <Card.Body>
            <label className="resume-drop-zone" htmlFor="resume-upload">
              <span className="resume-upload-icon"><UploadCloud size={27} /></span>
              <strong>{file ? file.name : 'Upload your resume'}</strong>
              <span>PDF format · Select a file to get AI-powered feedback</span>
              <span className="resume-browse-button">{file ? 'Choose a different file' : 'Browse files'}</span>
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
              />
            </label>
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
            <Button className="resume-analyze-button" onClick={handleUpload} disabled={loading || !file}>
              {loading ? <><Spinner size="sm" /> Analyzing...</> : <><FileText size={18} /> Analyze Resume</>}
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <div className="row g-4">
          <div className="col-md-4">
            <Card className="resume-result-score-card">
              <Card.Body>
                <span className="resume-result-label">LATEST ANALYSIS</span>
                <strong className="resume-result-score">{result.score || 0}<small>/100</small></strong>
                <span className="resume-result-caption">Resume score</span>
                <div className="resume-score-track"><span style={{ width: `${result.score || 0}%` }} /></div>
                <div className="resume-result-summary">
                  <strong>Summary</strong>
                  <p>{result.summary || 'No summary available.'}</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-8">
            <Card className="resume-result-section mb-3">
              <Card.Body>
              <h2 className="resume-section-title detected"><CheckCircle size={18}/> Detected Skills</h2>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {(result.detected_skills || []).map((s, i) => (
                  <span key={i} className="resume-skill-tag detected">{s}</span>
                ))}
              </div>
              </Card.Body>
            </Card>
            <Card className="resume-result-section mb-3">
              <Card.Body>
              <h2 className="resume-section-title missing"><XCircle size={18}/> Missing Skills</h2>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {(result.missing_skills || []).map((s, i) => (
                  <span key={i} className="resume-skill-tag missing">{s}</span>
                ))}
              </div>
              </Card.Body>
            </Card>
            <Card className="resume-result-section">
              <Card.Body>
                <h2 className="resume-section-title suggestions">Improvement Suggestions</h2>
                <ListGroup variant="flush">
                  {(result.suggestions || []).map((s, i) => (
                    <ListGroup.Item key={i} className="resume-suggestion"><CheckCircle size={15} />{s}</ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
            <Button variant="outline-primary" className="resume-analyze-again mt-3" onClick={() => {setResult(null); setFile(null);}}>
              Analyze Another Resume
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
