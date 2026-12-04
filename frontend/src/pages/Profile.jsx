import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Edit2, Save, X, LogOut } from 'lucide-react';
import { Button, Form } from 'react-bootstrap';

export default function Profile() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    const updatedUser = { ...user, ...formData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setIsEditing(false);
    window.location.reload();
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate('/login');
    }
  };

  // जर युजर नसेल तर
  if (!user) {
    return <div className="text-center p-5">Loading...</div>;
  }

  return (
    // बाकीच्या पेजेससारखा बॅकग्राउंड आणि स्टाईल
    <div className="container-fluid py-4" style={{ backgroundColor: '#f6f7fb', minHeight: 'calc(100vh - 70px)' }}>

      <div className="card shadow-sm border-0 mx-auto" style={{ borderRadius: '12px', maxWidth: '750px' }}>

        {/* Card Header with Close Button */}
        <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold" style={{ color: '#252744' }}>My Profile</h5>
          <button
            className="btn btn-light rounded-circle p-2"
            onClick={() => navigate(-1)} // मागील पेजवर परत जाण्यासाठी
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="card-body p-4">

          {/* Top Section: Avatar & Basic Info */}
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div className="d-flex align-items-center gap-3">
              {/* इथे रंग बदलला आहे (teal ऐवजी primary blue) */}
              <div
                className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center shadow-sm"
                style={{ width: '80px', height: '80px', fontSize: '32px', fontWeight: 'bold' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="mb-1 fw-bold" style={{ color: '#252744' }}>{user?.name}</h4>
                <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{user?.email}</p>
              </div>
            </div>

            {!isEditing ? (
              <Button variant="outline-primary" size="sm" onClick={() => setIsEditing(true)} className="d-flex align-items-center gap-2 px-3 py-2">
                <Edit2 size={16} /> Edit Profile
              </Button>
            ) : (
              <div className="d-flex gap-2">
                <Button variant="success" size="sm" onClick={handleSave} className="d-flex align-items-center gap-2 px-3">
                  <Save size={16} /> Save
                </Button>
                <Button variant="light" size="sm" onClick={() => setIsEditing(false)} className="d-flex align-items-center gap-2 px-3">
                  <X size={16} /> Cancel
                </Button>
              </div>
            )}
          </div>

          <hr className="my-4 text-muted" />

          {/* Info Section */}
          {!isEditing ? (
            <div className="row g-4">
              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="bg-light p-2 rounded-circle text-primary">
                  <User size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1">Full Name</small>
                  <span className="fw-semibold text-dark">{user?.name || 'N/A'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="bg-light p-2 rounded-circle text-primary">
                  <Mail size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1">Email Address</small>
                  <span className="fw-semibold text-dark">{user?.email || 'N/A'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="bg-light p-2 rounded-circle text-primary">
                  <Phone size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1">Phone Number</small>
                  <span className="fw-semibold text-dark">{user?.phone || 'Not added'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="bg-light p-2 rounded-circle text-primary">
                  <Calendar size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1">Joined Date</small>
                  <span className="fw-semibold text-dark">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Form */
            <Form className="px-md-4">
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold text-muted" style={{ fontSize: '13px' }}>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="bg-light border-0 py-2"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold text-muted" style={{ fontSize: '13px' }}>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  disabled
                  className="bg-light border-0 py-2"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold text-muted" style={{ fontSize: '13px' }}>Phone Number</Form.Label>
                <Form.Control
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className="bg-light border-0 py-2"
                />
              </Form.Group>
            </Form>
          )}

          <hr className="my-4 text-muted" />

          {/* Logout Section */}
          <div className="d-flex justify-content-between align-items-center bg-light p-3 rounded" style={{ border: '1px solid #e9ecef' }}>
            <div>
              <h6 className="mb-1 fw-bold text-dark">Account Actions</h6>
              <small className="text-muted">Log out from your account on this device.</small>
            </div>
            <Button variant="danger" size="sm" onClick={handleLogout} className="d-flex align-items-center gap-2 px-3 py-2">
              <LogOut size={16} /> Logout
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
