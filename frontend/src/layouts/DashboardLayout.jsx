import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function DashboardLayout() {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="d-flex dashboard-shell" style={{ minHeight: '100vh', background: '#f4f7fb' }}>
      {/* मोबाईलवर बॅकग्राउंड ओव्हरले */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 1040 }}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        isMobile={isMobile}
        closeSidebar={() => isMobile && setSidebarOpen(false)}
      />

      <div
        className="flex-grow-1 d-flex flex-column dashboard-main"
        style={{
          marginLeft: isMobile ? '0px' : sidebarOpen ? '240px' : '80px',
          transition: 'margin-left 0.3s',
          width: '100%',
        }}
      >
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div className="p-3 p-md-4 flex-grow-1" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 70px)' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
