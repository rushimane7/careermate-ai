import { useState, useEffect } from 'react'; // useEffect ॲड करा
import { startInterview, evaluateAnswer } from '../services/interview.service';
import { Card, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { Play, CheckCircle, AlertCircle, Mic, MicOff } from 'lucide-react'; // Mic आणि MicOff इम्पोर्ट करा

export default function Interview() {
  const [stage, setStage] = useState('setup');
  const [role, setRole] = useState('Software Developer');
  const [type, setType] = useState('technical');
  const [difficulty, setDifficulty] = useState('Medium');

  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answer, setAnswer] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [evaluation, setEvaluation] = useState(null);

  // ✅ नवीन स्टेट्स: Voice साठी
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // ✅ Voice Recognition सेट करा
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = 'en-US'; // तुम्हाला हवे असल्यास 'en-IN' करा

      recog.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setAnswer((prev) => prev + ' ' + finalTranscript);
        }
      };

      recog.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await startInterview(role, type, difficulty);
      setSessionId(data.session_id);
      setQuestions(data.questions);
      setStage('interview');
      setCurrentQIndex(0);
      setEvaluation(null);
      setAnswer('');
    } catch (err) {
      setError('Failed to start interview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer) return setError('Please type or speak an answer.');

    setLoading(true);
    setError('');
    try {
      const data = await evaluateAnswer(questions[currentQIndex], answer, sessionId);
      setEvaluation(data.evaluation);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.details || 'Failed to evaluate answer.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
      setAnswer('');
      setEvaluation(null);
      setError('');
    } else {
      setStage('setup');
      setError('');
    }
  };

  return (
    <div className="workspace-page interview-page">
      <header className="app-page-heading">
        <h1>AI Mock Interview</h1>
        <p>Set up a practice session and get ready for your next opportunity.</p>
      </header>

      {error && (
        <Alert variant="danger" className="d-flex align-items-center gap-2">
          <AlertCircle size={20} /> {error}
        </Alert>
      )}

      {stage === 'setup' && (
        <Card className="shadow-sm border-0 p-5 text-center">
          <h4 className="mb-4">Ready to practice?</h4>
          <Form className="w-50 mx-auto text-start">
            <Form.Group className="mb-3">
              <Form.Label>Target Role</Form.Label>
              <Form.Control type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. React Developer" />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Interview Type</Form.Label>
              <Form.Select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="technical">Technical</option>
                <option value="hr">HR / Behavioural</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Difficulty Level</Form.Label>
              <Form.Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy (Fresher)</option>
                <option value="Medium">Medium (Intermediate)</option>
                <option value="Hard">Hard (Advanced)</option>
              </Form.Select>
            </Form.Group>

            <Button variant="primary" size="lg" className="w-100" onClick={handleStart} disabled={loading}>
              {loading ? <><Spinner size="sm"/> Starting...</> : <><Play size={20} className="me-2"/> Start Interview</>}
            </Button>
          </Form>
        </Card>
      )}

      {stage === 'interview' && questions.length > 0 && (
        <div className="row g-4">
          <div className="col-md-7">
            <Card className="shadow-sm border-0 p-4">
              <h6 className="text-muted mb-2">Question {currentQIndex + 1} of {questions.length}</h6>
              <h4 className="mb-4">{questions[currentQIndex]}</h4>

              <Form.Group className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <Form.Label className="mb-0">Your Answer</Form.Label>

                  {/* ✅ Voice Button ॲड केले */}
                  <Button
                    variant={isListening ? "danger" : "outline-primary"}
                    size="sm"
                    onClick={toggleListening}
                    className="d-flex align-items-center gap-2"
                  >
                    {isListening ? <><MicOff size={16}/> Stop Recording</> : <><Mic size={16}/> Speak Answer</>}
                  </Button>
                </div>

                <Form.Control
                  as="textarea"
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type or click 'Speak Answer' to record your voice..."
                />
              </Form.Group>

              <Button variant="primary" onClick={handleSubmitAnswer} disabled={loading}>
                {loading ? <><Spinner size="sm"/> Evaluating...</> : 'Submit Answer'}
              </Button>
            </Card>
          </div>

          <div className="col-md-5">
            {evaluation ? (
              <Card className="shadow-sm border-0 p-4 bg-light">
                <h5 className="fw-bold text-success mb-3"><CheckCircle size={20}/> AI Feedback</h5>
                <div className="mb-3">
                  <h1 className="display-4 text-primary">{evaluation.score}/100</h1>
                </div>
                <p><strong>Feedback:</strong> {evaluation.feedback}</p>
                <p><strong>How to improve:</strong> {evaluation.improvement}</p>

                <Button variant="success" className="mt-3 w-100" onClick={handleNext}>
                  {currentQIndex < questions.length - 1 ? 'Next Question' : 'Finish Interview'}
                </Button>
              </Card>
            ) : (
              <Card className="shadow-sm border-0 p-4 text-center text-muted">
                <p>Submit your answer to see AI feedback here.</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
