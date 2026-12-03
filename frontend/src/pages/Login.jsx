import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Container, Card, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { Sparkles, ArrowRight, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-button"><ArrowLeft size={18} /><span>Back to Home</span></Link>
      <Container>
        <div className="auth-shell">
          <div className="auth-brand-panel">
            <Link className="auth-brand" to="/"><span className="brand-mark"><Sparkles size={20} /></span><span>CareerMate <strong>AI</strong></span></Link>
            <div className="auth-message">
              <span className="auth-kicker"><ShieldCheck size={16} /> Secure career workspace</span>
              <h1>Welcome back to your career journey.</h1>
              <p>Continue improving your resume, matching jobs, and practicing interviews.</p>
            </div>
            <div className="auth-proof"><div className="avatar-stack"><span>R</span><span>S</span><span>A</span></div><strong>Trusted by 10K+ learners</strong></div>
          </div>
          <Card className="auth-card">
            <Card.Body>
              <div className="auth-card-heading"><span>MEMBER LOGIN</span><h2>Sign in to CareerMate</h2><p>Enter your details to continue.</p></div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <InputGroup className="auth-password-group">
                    <Form.Control
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="outline-secondary"
                      className="auth-password-toggle"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </Button>
                  </InputGroup>
                </Form.Group>

                <Button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? 'Signing in...' : <>Sign In <ArrowRight size={18} /></>}
                </Button>
              </Form>

              <div className="auth-switch">New to CareerMate? <Link to="/register">Create an account</Link></div>
            </Card.Body>
          </Card>
        </div>
      </Container>
    </div>
  );
}
