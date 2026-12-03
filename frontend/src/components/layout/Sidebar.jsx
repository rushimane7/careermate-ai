import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Briefcase, Video, TrendingUp, LogOut, MessageCircle, Code, BrainCircuit } from 'lucide-react'; // ✅ BrainCircuit इम्पोर्ट
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

export default function Sidebar({ isOpen }) {
  const location = useLocation();
  const { logout, user } = useContext(AuthContext);

  const menuItems = [
    { path: '/app/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/app/resume', name: 'Resume Analyzer', icon: <FileText size={20} /> },
    { path: '/app/jobs', name: 'Job Matches', icon: <Briefcase size={20} /> },
    { path: '/app/aptitude', name: 'Aptitude Test', icon: <BrainCircuit size={20} /> }, // ✅ नवीन लिंक
    { path: '/app/coding', name: 'Coding Test', icon: <Code size={20} /> },
    { path: '/app/interview', name: 'AI Interview', icon: <Video size={20} /> },
    { path: '/app/skill-gap', name: 'Skill Gap', icon: <TrendingUp size={20} /> },
    { path: '/app/chatbot', name: 'AI Chatbot', icon: <MessageCircle size={20} /> },
  ];

  return (
    <div
      className="d-flex flex-column bg-white border-end position-fixed h-100"
      style={{
        width: isOpen ? '210px' : '68px',
        padding: isOpen ? '18px 14px' : '18px 10px',
        transition: 'width 0.3s',
        zIndex: 1000,
        overflow: 'hidden'
      }}
    >
      <h3 className="sidebar-brand fw-bold mb-4 text-truncate" style={{ color: '#087d77', fontSize: isOpen ? '1.35rem' : '0' }}>
        {isOpen ? 'CareerMate AI' : ''}
      </h3>

      <div className="flex-grow-1 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`d-flex align-items-center gap-3 text-decoration-none mb-2 p-3 rounded ${location.pathname === item.path ? 'bg-primary text-white' : 'text-muted'}`}
            style={{ transition: '0.2s', justifyContent: isOpen ? 'flex-start' : 'center' }}
            title={!isOpen ? item.name : ''}
          >
            {item.icon}
            {isOpen && <span className="fw-semibold text-nowrap">{item.name}</span>}
          </Link>
        ))}
      </div>

      <div className="border-top pt-3">
        {isOpen && (
          <div className="mb-3 px-2">
            <small className="text-muted d-block">Logged in as</small>
            <strong className="text-truncate d-block">{user?.name}</strong>
          </div>
        )}
        <button onClick={logout} className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 p-2">
          <LogOut size={18} /> {isOpen && 'Logout'}
        </button>
      </div>
    </div>
  );
}
