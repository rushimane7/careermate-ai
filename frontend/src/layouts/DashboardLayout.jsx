import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="d-flex dashboard-shell" style={{ minHeight: '100vh', background: '#f4f7fb' }}>
      <Sidebar isOpen={sidebarOpen} />
      <div className="flex-grow-1 d-flex flex-column dashboard-main" style={{ marginLeft: sidebarOpen ? '210px' : '68px', transition: 'margin-left 0.3s' }}>
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div className="p-4 flex-grow-1" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 70px)' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
