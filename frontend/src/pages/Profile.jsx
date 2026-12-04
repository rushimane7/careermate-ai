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

  // Joined Date ची माहिती मिळवणे
  // बॅकएंडमधून आलेली तारीख (created_at) किंवा आजची तारीख दाखवणे
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : (user?.joined_at ? new Date(user.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent');

  if (!user) {
    return <div className="text-center p-5">Loading...</div>;
  }

  return (
    <div className="container-fluid py-4" style={{ backgroundColor: '#f4f6fc', minHeight: 'calc(100vh - 70px)' }}>

      <div className="card shadow-lg border-0 mx-auto" style={{ borderRadius: '16px', maxWidth: '750px', overflow: 'hidden' }}>

        {/* खूप छान Gradient Header */}
        <div
          className="card-header border-0 p-4 d-flex justify-content-between align-items-center"
          style={{
            background: 'linear-gradient(135deg, #5a52ad 0%, #7b73e0 100%)',
            color: 'white'
          }}
        >
          <h5 className="mb-0 fw-bold">My Profile</h5>
          <button
            className="btn btn-light rounded-circle p-2 shadow-sm"
            onClick={() => navigate(-1)}
            title="Close"
            style={{ width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} className="text-dark" />
          </button>
        </div>

        <div className="card-body p-4 bg-white">

          {/* Top Section: Avatar & Info */}
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div className="d-flex align-items-center gap-3">
              {/* Gradient Avatar */}
              <div
                className="text-white rounded-circle d-flex justify-content-center align-items-center shadow"
                style={{
                  width: '80px',
                  height: '80px',
                  fontSize: '32px',
                  fontWeight: 'bold',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)'
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="mb-1 fw-bold" style={{ color: '#252744' }}>{user?.name}</h4>
                <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{user?.email}</p>
              </div>
            </div>

            {!isEditing ? (
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill fw-semibold"
              >
                <Edit2 size={16} /> Edit Profile
              </Button>
            ) : (
              <div className="d-flex gap-2">
                <Button variant="success" size="sm" onClick={handleSave} className="d-flex align-items-center gap-2 px-3 rounded-pill">
                  <Save size={16} /> Save
                </Button>
                <Button variant="light" size="sm" onClick={() => setIsEditing(false)} className="d-flex align-items-center gap-2 px-3 rounded-pill border">
                  <X size={16} /> Cancel
                </Button>
              </div>
            )}
          </div>

          <hr className="my-4 text-muted" />

          {/* Info Section with colored icons */}
          {!isEditing ? (
            <div className="row g-4">
              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="p-2 rounded-circle" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
                  <User size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1 fw-semibold">Full Name</small>
                  <span className="fw-bold text-dark">{user?.name || 'N/A'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="p-2 rounded-circle" style={{ backgroundColor: '#fce7f3', color: '#db2777' }}>
                  <Mail size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1 fw-semibold">Email Address</small>
                  <span className="fw-bold text-dark">{user?.email || 'N/A'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="p-2 rounded-circle" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
                  <Phone size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1 fw-semibold">Phone Number</small>
                  <span className="fw-bold text-dark">{user?.phone || 'Not added'}</span>
                </div>
              </div>

              <div className="col-md-6 d-flex align-items-start gap-3">
                <div className="p-2 rounded-circle" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
                  <Calendar size={20} />
                </div>
                <div>
                  <small className="text-muted d-block mb-1 fw-semibold">Joined Date</small>
                  <span className="fw-bold text-dark">{joinedDate}</span>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Form */
            <Form className="px-md-2">
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold text-muted" style={{ fontSize: '13px' }}>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="bg-light border-0 py-2 shadow-none"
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
                  className="bg-light border-0 py-2 shadow-none"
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
                  className="bg-light border-0 py-2 shadow-none"
                />
              </Form.Group>
            </Form>
          )}

          <hr className="my-4 text-muted" />

          {/* Logout Section */}
          <div
            className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 p-3 rounded"
            style={{ backgroundColor: '#fff1f2', border: '1px solid #fecdd3' }}
          >
            <div>
              <h6 className="mb-1 fw-bold text-dark">Account Actions</h6>
              <small className="text-muted">Log out from your account on this device.</small>
            </div>
            <Button variant="danger" size="sm" onClick={handleLogout} className="d-flex align-items-center gap-2 px-4 py-2 rounded-pill fw-semibold">
              <LogOut size={16} /> Logout
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
