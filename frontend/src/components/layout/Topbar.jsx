import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Bell, Search, Menu } from 'lucide-react';

export default function Topbar({ toggleSidebar }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="dashboard-topbar bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center" style={{ height: '70px', position: 'sticky', top: 0, zIndex: 999 }}>
      <div className="d-flex align-items-center gap-3">
        <button className="btn btn-light p-2 rounded-circle" onClick={toggleSidebar}>
          <Menu size={20} />
        </button>
        <div className="d-none d-md-flex align-items-center bg-light px-3 py-2 rounded-pill" style={{ width: '300px' }}>
          <Search size={18} className="text-muted me-2" />
          <input type="text" placeholder="Search..." className="bg-transparent border-0 outline-none w-100" style={{ outline: 'none' }} />
        </div>
      </div>

      <div className="d-flex align-items-center gap-4">
        <Bell size={20} className="text-muted" style={{ cursor: 'pointer' }} />
        <div
          className="d-flex align-items-center gap-2"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/app/profile')} // ✅ इथे '/app/profile' असे बदलले आहे
        >
          <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center" style={{ width: '40px', height: '40px', fontWeight: 'bold' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="d-none d-md-block">
            <div className="fw-bold" style={{ fontSize: '14px' }}>{user?.name}</div>
            <div className="text-muted" style={{ fontSize: '12px' }}>{user?.email}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
