import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function DashboardLayout() {
  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f4f7f6' }}>
      <Sidebar />
      <div className="flex-grow-1 d-flex flex-column">
        <Topbar />
        <div className="p-4 flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
