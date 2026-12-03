import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import api from '../services/api';
import { Sparkles, ArrowRight, Rocket, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password, phone });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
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
              <span className="auth-kicker"><Rocket size={16} /> Start building your future</span>
              <h1>Turn your potential into career progress.</h1>
              <p>Get one focused workspace for resume feedback, job discovery, skill growth, and interview practice.</p>
            </div>
            <div className="auth-proof"><div className="avatar-stack"><span>R</span><span>S</span><span>A</span></div><strong>Join 10K+ learners</strong></div>
          </div>
          <Card className="auth-card">
            <Card.Body>
              <div className="auth-card-heading"><span>CREATE ACCOUNT</span><h2>Start for free</h2><p>Set up your career workspace.</p></div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control type="text" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Mobile Number</Form.Label>
                  <Form.Control
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                  />
                  <Form.Text className="text-muted">Enter 10 digits only.</Form.Text>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <InputGroup className="auth-password-group">
                    <Form.Control
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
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
                  {loading ? 'Creating account...' : <>Create Account <ArrowRight size={18} /></>}
                </Button>
              </Form>

              <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
            </Card.Body>
          </Card>
        </div>
      </Container>
    </div>
  );
}
