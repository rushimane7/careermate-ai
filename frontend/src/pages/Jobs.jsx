import { useState, useEffect } from 'react';
import { getJobs, saveJob } from '../services/job.service';
import { Card, Button, Form, Row, Col, Badge, Spinner, Alert } from 'react-bootstrap';
import { Briefcase, MapPin, DollarSign, Search } from 'lucide-react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [jobTypeFilter, setJobTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getJobs(search);
      setJobs(data);
    } catch (err) {
      // जर 401 आला तर "Unauthorized" मेसेज दाखवा
      setError(err.response?.data?.error || 'Failed to load jobs. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))];
  const jobTypes = [...new Set(jobs.map((job) => job.job_type).filter(Boolean))];
  const filteredJobs = jobs.filter((job) =>
    (locationFilter === 'all' || job.location === locationFilter)
    && (jobTypeFilter === 'all' || job.job_type === jobTypeFilter)
  );

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleSave = async (id) => {
    try {
      await saveJob(id);
      setSavedMsg(`Job saved successfully!`);
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      alert('Failed to save job');
    }
  };

  return (
    <div className="workspace-page jobs-page">
      <header className="app-page-heading">
        <h1>Job Matches</h1>
        <p>Discover roles that match your skills and career goals.</p>
      </header>

      {savedMsg && <Alert variant="success">{savedMsg}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="job-search-panel mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch} className="job-search-form d-flex gap-2">
            <Form.Control
              type="text"
              placeholder="Search by job title or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Form.Select aria-label="Filter by location" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
              <option value="all">All locations</option>
              {locations.map((location) => <option key={location} value={location}>{location}</option>)}
            </Form.Select>
            <Form.Select aria-label="Filter by job type" value={jobTypeFilter} onChange={(e) => setJobTypeFilter(e.target.value)}>
              <option value="all">All job types</option>
              {jobTypes.map((jobType) => <option key={jobType} value={jobType}>{jobType}</option>)}
            </Form.Select>
            <Button type="submit" variant="primary"><Search size={18}/></Button>
          </Form>
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center mt-5"><Spinner animation="border" variant="primary" /></div>
      ) : filteredJobs.length === 0 ? (
        <p className="text-center text-muted">{jobs.length ? 'No jobs match these filters.' : 'No jobs found. Try logging out and logging in again, or ensure you have uploaded a resume.'}</p>
      ) : (
        <Row className="g-4">
          {filteredJobs.map(job => (
            <Col md={6} lg={4} key={job.id}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="fw-bold text-primary mb-0">{job.title}</h5>
                    <Badge bg={job.match_score >= 70 ? 'success' : job.match_score >= 40 ? 'warning' : 'secondary'}>
                      {job.match_score}% Match
                    </Badge>
                  </div>
                  <h6 className="text-muted mb-3">{job.company}</h6>

                  <div className="mb-3 text-muted d-flex flex-column gap-1" style={{ fontSize: '14px' }}>
                    <span className="d-flex align-items-center gap-2"><MapPin size={14}/> {job.location}</span>
                    <span className="d-flex align-items-center gap-2"><Briefcase size={14}/> {job.job_type}</span>
                    {job.salary_range && <span className="d-flex align-items-center gap-2"><DollarSign size={14}/> {job.salary_range}</span>}
                  </div>

                  <div className="flex-grow-1 mb-3">
                    <div className="d-flex flex-wrap gap-1">
                      {job.required_skills && JSON.parse(job.required_skills).map((skill, i) => (
                        <Badge key={i} bg="light" text="dark" className="border">{skill}</Badge>
                      ))}
                    </div>
                  </div>

                  <Button variant="outline-primary" className="w-100" onClick={() => handleSave(job.id)}>
                    Save Job
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
