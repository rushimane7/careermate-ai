import { useState, useEffect } from 'react';
import { Card, Button, Form, Badge, Spinner, Alert } from 'react-bootstrap';
import { Timer, CheckCircle, XCircle, ArrowRight, BrainCircuit, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function AptitudeTest() {
  const [stage, setStage] = useState('setup'); // setup, test, result
  const [category, setCategory] = useState('Quantitative');
  const [difficulty, setDifficulty] = useState('Easy'); // ✅ नवीन स्टेट
  const [loading, setLoading] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [userAnswers, setUserAnswers] = useState([]); // ✅ प्रत्येक उत्तर सेव्ह करण्यासाठी
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60); // ६० सेकंद प्रति प्रश्न
  const [error, setError] = useState('');

  // ⏱️ टाइमर लॉजिक
  useEffect(() => {
    let timer;
    if (stage === 'test' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && stage === 'test') {
      handleNextQuestion(); // वेळ संपल्यास पुढील प्रश्न
    }
    return () => clearInterval(timer);
  }, [stage, timeLeft]);

  const startTest = async () => {
    setLoading(true);
    setError('');
    try {
      // ✅ बॅकएंडला category आणि difficulty पाठवा
      const res = await api.post('/aptitude/generate', { category, difficulty });
      setQuestions(res.data.questions);
      setStage('test');
      setCurrentQIndex(0);
      setScore(0);
      setUserAnswers([]); // उत्तरे रीसेट करा
      setTimeLeft(60);
    } catch (err) {
      setError(err.response?.data?.error || 'प्रश्न लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    const currentQuestion = questions[currentQIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    // ✅ सध्याचे उत्तर सेव्ह करा
    setUserAnswers((prev) => [
      ...prev,
      {
        question: currentQuestion.question,
        selected: selectedAnswer,
        correct: currentQuestion.correctAnswer,
        isCorrect: isCorrect
      }
    ]);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
      setSelectedAnswer('');
      setTimeLeft(60);
    } else {
      setStage('result');
    }
  };

  return (
    <div className="workspace-page aptitude-page">
      <header className="app-page-heading">
        <h1>Aptitude Test</h1>
        <p>Test your quantitative, logical, and verbal skills.</p>
      </header>

      {error && <Alert variant="danger">{error}</Alert>}

      {stage === 'setup' && (
        <Card className="aptitude-panel aptitude-setup-panel">
          <Card.Body>
            <div className="aptitude-setup-content">
              <span className="aptitude-icon"><BrainCircuit size={27} /></span>
              <h2>Ready to test your aptitude?</h2>
              <p>Choose a category and put your skills to the test.</p>

              <Form.Group className="aptitude-category-field">
                <Form.Label>Select Category</Form.Label>
                <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="Quantitative">Quantitative Aptitude</option>
                  <option value="Logical">Logical Reasoning</option>
                  <option value="Verbal">Verbal Ability</option>
                </Form.Select>
              </Form.Group>

              {/* ✅ नवीन ड्रॉपडाऊन: डिफिकल्टी साठी */}
              <Form.Group className="aptitude-category-field">
                <Form.Label>Select Difficulty</Form.Label>
                <Form.Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </Form.Select>
              </Form.Group>

              <Button
                onClick={startTest}
                disabled={loading}
                className="aptitude-primary-button"
              >
                {loading ? <><Spinner size="sm"/> Generating...</> : 'Start Test'}
                {!loading && <ArrowRight size={17} />}
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {stage === 'test' && questions.length > 0 && (
        <Card className="aptitude-panel aptitude-test-panel">
          <Card.Body>
            <div className="aptitude-test-topline">
              <Badge className="aptitude-progress-badge">
                Question {currentQIndex + 1} of {questions.length}
              </Badge>
              <div className={`aptitude-timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
                <Timer size={17} /> <span>{timeLeft}s</span>
              </div>
            </div>

            <h2 className="aptitude-question">{questions[currentQIndex].question}</h2>

            <div className="aptitude-options">
              {questions[currentQIndex].options.map((option, idx) => (
                <div
                  key={idx}
                  className={`aptitude-option ${selectedAnswer === option ? 'selected' : ''}`}
                  onClick={() => setSelectedAnswer(option)}
                >
                  <Form.Check
                    type="radio"
                    label={option}
                    checked={selectedAnswer === option}
                    onChange={() => setSelectedAnswer(option)}
                  />
                </div>
              ))}
            </div>

            <Button
              className="aptitude-primary-button aptitude-next-button"
              onClick={handleNextQuestion}
              disabled={!selectedAnswer}
            >
              {currentQIndex === questions.length - 1 ? 'Finish Test' : 'Next Question'} <ArrowRight size={17} />
            </Button>
          </Card.Body>
        </Card>
      )}

      {stage === 'result' && (
        <Card className="aptitude-panel aptitude-result-panel">
          <Card.Body>
            <span className="aptitude-result-icon"><CheckCircle size={27} /></span>
            <h2>Test Completed!</h2>
            <div className="aptitude-result-score">{score}<small> / {questions.length}</small></div>
            <p>You answered {score} out of {questions.length} questions correctly.</p>

            {/* ✅ सविस्तर रिझल्ट: कोणते बरोबर/चुकीचे */}
            <div className="mt-4 text-start">
              <h5 className="fw-bold mb-3">Detailed Review</h5>
              <div className="d-flex flex-column gap-3 mb-4">
                {userAnswers.map((ans, idx) => (
                  <Card key={idx} className="border-0 shadow-sm">
                    <Card.Body className="p-3">
                      <div className="d-flex align-items-start gap-3">
                        {ans.isCorrect ? (
                          <CheckCircle className="text-success mt-1" size={20} />
                        ) : (
                          <XCircle className="text-danger mt-1" size={20} />
                        )}
                        <div>
                          <p className="fw-semibold mb-1">Q{idx + 1}: {ans.question}</p>
                          <p className="mb-1 text-success">Correct Answer: {ans.correct}</p>
                          {!ans.isCorrect && (
                            <p className="mb-0 text-danger">Your Answer: {ans.selected || 'Not Answered'}</p>
                          )}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            </div>

            <Button variant="outline-primary" className="aptitude-retry-button" onClick={() => setStage('setup')}>
              <RefreshCw size={16} className="me-2" /> Take Another Test
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
