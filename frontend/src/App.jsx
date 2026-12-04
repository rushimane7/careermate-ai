import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import SkillGap from './pages/SkillGap';
import Interview from './pages/Interview';
import Chatbot from './pages/Chatbot';
import CodingAssessment from './pages/CodingAssessment';
import AptitudeTest from './pages/AptitudeTest';
import Profile from './pages/Profile'; // ✅ नवीन इम्पोर्ट
import DashboardLayout from './layouts/DashboardLayout';

const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="resume" element={<ResumeAnalyzer />} />
            <Route path="skill-gap" element={<SkillGap />} />
            <Route path="interview" element={<Interview />} />
            <Route path="chatbot" element={<Chatbot />} />
            <Route path="coding" element={<CodingAssessment />} />
            <Route path="aptitude" element={<AptitudeTest />} />
            <Route path="profile" element={<Profile />} /> {/* ✅ नवीन राऊट */}
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
