import { Link } from 'react-router-dom';
import { ArrowRight, Bot, FileText, Briefcase, TrendingUp, Sparkles, Star, Play, Users, Award, Target, CheckCircle2, ChevronRight } from 'lucide-react';
import { Container, Row, Col, Card } from 'react-bootstrap';

export default function LandingPage() {
  const features = [
    { icon: <FileText size={26} />, title: 'AI Resume Analyzer', desc: 'Get instant feedback, an ATS score, and a clear list of missing skills.', tone: 'blue' },
    { icon: <Briefcase size={26} />, title: 'Smart Job Matching', desc: 'Discover roles that match your experience with real-time match scores.', tone: 'green' },
    { icon: <Bot size={26} />, title: 'AI Mock Interview', desc: 'Practice technical and HR interviews with helpful, actionable feedback.', tone: 'yellow' },
    { icon: <TrendingUp size={26} />, title: 'Skill Gap Analysis', desc: 'Identify skill gaps and follow a personalized learning roadmap.', tone: 'cyan' },
  ];

  const testimonials = [
    { name: 'Rahul Sharma', role: 'Software Engineer', initial: 'R' },
    { name: 'Sneha Patil', role: 'Frontend Developer', initial: 'S' },
    { name: 'Amit Kumar', role: 'Data Analyst', initial: 'A' },
  ];

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <Container className="landing-nav-inner">
          <Link className="landing-brand" to="/">
            <span className="brand-mark"><Sparkles size={20} /></span>
            <span>CareerMate <strong>AI</strong></span>
          </Link>
          <div className="landing-nav-actions">
            <Link to="/login" className="nav-login">Login</Link>
            <Link to="/register" className="nav-start">Get Started</Link>
          </div>
        </Container>
      </nav>

      <main>
        <section className="hero-section">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <Container>
            <Row className="align-items-center min-vh-hero">
              <Col lg={6} className="hero-copy">
                <div className="hero-eyebrow"><Sparkles size={16} /> Your smarter career platform</div>
                <h1>Your Career.<br /><span>Your AI Advantage.</span></h1>
                <p className="hero-description">Empower your job search with AI-driven resume analysis, smart job matching, mock interviews, and personalized career guidance.</p>
                <div className="hero-actions">
                  <Link to="/register" className="hero-primary">Get Started for Free <ArrowRight size={19} /></Link>
                  <a href="#features" className="hero-secondary"><span className="play-dot"><Play size={16} fill="currentColor" /></span> Explore Features</a>
                </div>
                <div className="hero-trust">
                  <div className="avatar-stack"><span>R</span><span>S</span><span>A</span></div>
                  <div><strong>10,000+ learners</strong><small>growing every day</small></div>
                </div>
              </Col>
              <Col lg={6} className="hero-preview-col mt-4 mt-lg-0">
                <div className="preview-glow" />
                <Card className="career-preview">
                  <div className="preview-bar"><span /><span /><span /><small>CareerMate Dashboard</small></div>
                  <div className="preview-body">
                    <div className="preview-greeting"><div><small>Welcome back</small><strong>Career Overview</strong></div><span>72%</span></div>
                    <div className="preview-metrics">
                      <div className="metric-card"><div className="metric-icon blue"><FileText size={21} /></div><div><small>Resume score</small><strong>85<span>/100</span></strong></div></div>
                      <div className="metric-card"><div className="metric-icon green"><Briefcase size={21} /></div><div><small>Top job match</small><strong className="green-text">Frontend Dev</strong><em>92% match</em></div></div>
                      <div className="metric-card"><div className="metric-icon amber"><TrendingUp size={21} /></div><div><small>Interview readiness</small><strong className="amber-text">78%</strong></div></div>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        <section id="features" className="landing-section features-section">
          <Container>
            <div className="section-heading">
              <span>POWERFUL FEATURES</span>
              <h2>Supercharge Your Career Journey</h2>
              <p>Everything you need to land your dream job, powered by AI.</p>
            </div>
            <Row className="g-4">
              {features.map((feature) => (
                <Col md={6} lg={3} key={feature.title}>
                  <Card className="feature-card h-100">
                    <div className={`feature-icon ${feature.tone}`}>{feature.icon}</div>
                    <h3>{feature.title}</h3>
                    <p>{feature.desc}</p>
                    <Link to="/register" className="feature-link">Learn more <ChevronRight size={16} /></Link>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        <section className="landing-section steps-section">
          <Container>
            <div className="section-heading">
              <span>HOW IT WORKS</span>
              <h2>Get Started in 3 Simple Steps</h2>
              <p>Your next career opportunity is closer than you think.</p>
            </div>
            <div className="steps-grid">
              {[
                ['1', 'Create Your Profile', 'Sign up for free and build your career profile.'],
                ['2', 'Upload Resume & Chat AI', 'Get AI analysis and guidance from your career mentor.'],
                ['3', 'Land Your Dream Job', 'Apply to matched jobs and prepare with AI interviews.'],
              ].map((step, index) => (
                <div className="step-card" key={step[0]}>
                  <div className="step-number">{step[0]}</div>
                  {index < 2 && <div className="step-line d-none d-md-block" />}
                  <h3>{step[1]}</h3>
                  <p>{step[2]}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section className="stats-section">
          <Container>
            <Row className="g-4 text-center">
              {[
                [<Users size={27} />, '10K+', 'Students Empowered', 'blue'],
                [<FileText size={27} />, '50K+', 'Resumes Analyzed', 'green'],
                [<Target size={27} />, '95%', 'Interview Success', 'yellow'],
                [<Award size={27} />, '500+', 'Hiring Partners', 'red'],
              ].map(([icon, value, label, tone]) => (
                <Col xs={6} md={3} key={label}>
                  <div className={`stat-icon ${tone}`}>{icon}</div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        <section className="landing-section testimonials-section">
          <Container>
            <div className="section-heading">
              <span>SUCCESS STORIES</span>
              <h2>What Our Users Say</h2>
              <p>Real stories from learners who moved closer to their goals.</p>
            </div>
            <Row className="g-4">
              {testimonials.map((person) => (
                <Col md={4} key={person.name}>
                  <Card className="testimonial-card h-100">
                    <div className="testimonial-stars">{[1,2,3,4,5].map((star) => <Star key={star} size={17} fill="currentColor" />)}</div>
                    <p>"CareerMate AI completely transformed my job search. It gave me clear feedback and the confidence to perform better."</p>
                    <div className="testimonial-person"><span>{person.initial}</span><div><strong>{person.name}</strong><small>{person.role}</small></div><CheckCircle2 size={18} /></div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      </main>

      <footer className="landing-footer">
        <Container>
          <Row className="g-4">
            <Col md={5}>
              <Link className="landing-brand footer-brand" to="/"><span className="brand-mark"><Sparkles size={20} /></span><span>CareerMate <strong>AI</strong></span></Link>
              <p>Your AI-powered career assistant for resumes, jobs, interviews, and skill growth.</p>
            </Col>
            <Col xs={6} md={2}>
              <h3>Product</h3>
              <a href="#features">Features</a><Link to="/register">Pricing</Link><a href="#features">Testimonials</a>
            </Col>
            <Col xs={6} md={2}>
              <h3>Resources</h3>
              <a href="#features">Blog</a><a href="#features">Help Center</a><a href="#features">Contact Us</a>
            </Col>
            <Col md={3}>
              <h3>Stay inspired</h3>
              <div className="newsletter"><input type="email" placeholder="Email address" /><button aria-label="Subscribe"><ArrowRight size={18} /></button></div>
            </Col>
          </Row>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} CareerMate AI. All rights reserved.</span><span>Privacy · Terms</span></div>
        </Container>
      </footer>
    </div>
  );
}
