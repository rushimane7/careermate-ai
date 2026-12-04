import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Phone, Calendar, Edit2, Save, X } from 'lucide-react';
import { Button, Form, Alert } from 'react-bootstrap';

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState(null); // एरर हँडलिंगसाठी

  // जर युजर डेटा नसेल तर डिफॉल्ट व्हॅल्यूज
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // जर युजर लॉगिन नसेल तर हा मेसेज दाखवा (पांढरा स्क्रीन येणार नाही)
  if (!user) {
    return (
      <div className="container py-5 text-center">
        <Alert variant="warning">User not found. Please login again.</Alert>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    try {
      // TODO: API call to update profile
      // await api.put('/auth/profile', formData);

      const updatedUser = { ...user, ...formData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setIsEditing(false);
      window.location.reload();
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    }
  };

  return (
    <div className="container py-4">
      {/* एरर असल्यास दाखवण्यासाठी */}
      {error && <Alert variant="danger">{error}</Alert>}

      <div className="card shadow-sm border-0" style={{ borderRadius: '16px', maxWidth: '700px', margin: '0 auto' }}>
        <div className="card-body p-4">

          {/* Header */}
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center"
                style={{ width: '80px', height: '80px', fontSize: '32px', fontWeight: 'bold' }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <h4 className="mb-0 fw-bold">{user?.name || 'User'}</h4>
                <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{user?.email || 'No Email'}</p>
              </div>
            </div>

            {!isEditing ? (
              <Button variant="outline-primary" size="sm" onClick={() => setIsEditing(true)} className="d-flex align-items-center gap-1">
                <Edit2 size={14} /> Edit
              </Button>
            ) : (
              <div className="d-flex gap-2">
                <Button variant="success" size="sm" onClick={handleSave} className="d-flex align-items-center gap-1">
                  <Save size={14} /> Save
                </Button>
                <Button variant="light" size="sm" onClick={() => setIsEditing(false)} className="d-flex align-items-center gap-1">
                  <X size={14} /> Cancel
                </Button>
              </div>
            )}
          </div>

          <hr />

          {/* Profile Info */}
          {!isEditing ? (
            <div className="row g-3">
              <div className="col-md-6 d-flex align-items-center gap-2">
                <User size={18} className="text-muted" />
                <span><strong>Name:</strong> {user?.name || 'N/A'}</span>
              </div>
              <div className="col-md-6 d-flex align-items-center gap-2">
                <Mail size={18} className="text-muted" />
                <span><strong>Email:</strong> {user?.email || 'N/A'}</span>
              </div>
              <div className="col-md-6 d-flex align-items-center gap-2">
                <Phone size={18} className="text-muted" />
                <span><strong>Phone:</strong> {user?.phone || 'Not added'}</span>
              </div>
              <div className="col-md-6 d-flex align-items-center gap-2">
                <Calendar size={18} className="text-muted" />
                <span><strong>Joined:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          ) : (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold" style={{ fontSize: '13px' }}>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold" style={{ fontSize: '13px' }}>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  disabled
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold" style={{ fontSize: '13px' }}>Phone</Form.Label>
                <Form.Control
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                />
              </Form.Group>
            </Form>
          )}

        </div>
      </div>
    </div>
  );
}
