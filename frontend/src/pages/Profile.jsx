import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Phone, Calendar } from 'lucide-react';

export default function Profile() {
  const { user } = useContext(AuthContext);

  return (
    <div className="container py-4">
      <div className="card shadow-sm border-0" style={{ borderRadius: '12px' }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center" style={{ width: '80px', height: '80px', fontSize: '32px', fontWeight: 'bold' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="mb-0 fw-bold">{user?.name}</h4>
              <p className="text-muted mb-0">{user?.email}</p>
            </div>
          </div>
          <hr />
          <div className="row g-3">
            <div className="col-md-6 d-flex align-items-center gap-2">
              <User size={18} className="text-muted" />
              <span><strong>Name:</strong> {user?.name}</span>
            </div>
            <div className="col-md-6 d-flex align-items-center gap-2">
              <Mail size={18} className="text-muted" />
              <span><strong>Email:</strong> {user?.email}</span>
            </div>
            {user?.phone && (
              <div className="col-md-6 d-flex align-items-center gap-2">
                <Phone size={18} className="text-muted" />
                <span><strong>Phone:</strong> {user.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
