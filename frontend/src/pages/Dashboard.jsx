import { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Card, Row, Col } from 'react-bootstrap';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center mt-5"><div className="spinner-border text-primary" role="status" /></div>;
  }

  const resumeScore = stats?.resume_score ?? 0;
  const readinessScore = stats?.readiness_score ?? 0;
  const profileCompletion = stats?.profile_completion ?? 0;
  const activities = stats?.recent_activities ?? [];
  const scoreTone = (value) => value >= 70 ? 'good' : value >= 40 ? 'attention' : 'low';

  return (
    <div className="app-dashboard">
      <header className="app-page-heading">
        <h1>Dashboard</h1>
        <p>Welcome back, {stats?.name || 'there'}</p>
      </header>

      <section className="profile-prompt">
        <div>
          <strong>Next step: complete your profile</strong>
          <p>You are at {profileCompletion}%. A fuller profile helps improve your job matches.</p>
        </div>
        <button type="button" onClick={() => navigate('/app/skill-gap')}>Explore skill gaps</button>
      </section>

      <Row className="g-3 app-stats-grid">
        {[
          ['ATS resume score', `${resumeScore}/100`, scoreTone(resumeScore), resumeScore >= 70 ? 'Good' : resumeScore > 0 ? 'Needs work' : 'Getting started'],
          ['Career readiness', `${readinessScore}%`, scoreTone(readinessScore), readinessScore >= 70 ? 'On track' : 'Needs work'],
          ['Profile completion', `${profileCompletion}%`, scoreTone(profileCompletion), profileCompletion >= 100 ? 'Complete' : 'Incomplete'],
          ['Interview practice', 'Start', 'action'],
        ].map(([label, value, tone, scoreLabel]) => (
          <Col xs={12} sm={6} xl={3} key={label}>
            <Card
              as={tone === 'action' ? 'button' : 'div'}
              type={tone === 'action' ? 'button' : undefined}
              className={`app-stat-card ${tone === 'action' ? 'is-action' : ''}`}
              onClick={tone === 'action' ? () => navigate('/app/interview') : undefined}
            >
              <Card.Body>
                <small>{label}</small>
                <strong>{value}</strong>
                {tone === 'action'
                  ? <span>Begin mock interview</span>
                  : <span className={`score-state ${tone}`}>{scoreLabel}</span>}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-3 app-dashboard-lower mt-1">
        <Col xs={12} lg={7}>
          <Card className="app-panel recent-activity-panel">
            <Card.Body>
              <h2>Recent activity</h2>
              {activities.length ? activities.slice(0, 5).map((activity, index) => (
                <div className="activity-row" key={`${activity.created_at}-${index}`}>
                  <div>
                    <strong>{activity.description}</strong>
                    <small>{activity.activity_type?.replace(/_/g, ' ')}</small>
                  </div>
                  <time>{new Date(activity.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                </div>
              )) : (
                <div className="activity-empty">
                  <p>No activity yet. Analyze a resume or explore job matches to get started.</p>
                </div>
              )}
              <p className="activity-footnote">Interviews and saved jobs will appear here.</p>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} lg={5}>
          <Card className="app-panel ats-breakdown-panel">
            <Card.Body>
              <h2>ATS breakdown</h2>
              {[
                ['Resume score', resumeScore, '/100'],
                ['Career readiness', readinessScore, '%'],
                ['Profile completion', profileCompletion, '%'],
              ].map(([label, value, suffix]) => (
                <div className="breakdown-row" key={label}>
                  <span>{label}</span>
                  <i><b style={{ width: `${value}%` }} /></i>
                  <strong>{value}{suffix}</strong>
                </div>
              ))}
              <button type="button" className="breakdown-link" onClick={() => navigate('/app/resume')}>View resume analysis</button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
