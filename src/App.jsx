import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CalibrationProvider } from './context/CalibrationContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ToolsList from './pages/ToolsList';
import PeriodicInspections from './pages/PeriodicInspections';
import LabRequests from './pages/LabRequests';
import OutOfCalibration from './pages/OutOfCalibration';

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('cal_current_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('cal_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('cal_current_user');
  };

  return (
    <CalibrationProvider>
      <HashRouter>
        {!currentUser ? (
          <Routes>
            <Route
              path="*"
              element={
                <Login
                  onLogin={handleLogin}
                  isDark={isDark}
                  toggleTheme={() => setIsDark((prev) => !prev)}
                />
              }
            />
          </Routes>
        ) : (
          <Layout
            isDark={isDark}
            toggleTheme={() => setIsDark((prev) => !prev)}
            currentUser={currentUser}
            onLogout={handleLogout}
          >
            <Routes>
              <Route path="/" element={<Dashboard currentUser={currentUser} />} />
              <Route path="/tools" element={<ToolsList role={currentUser.role} />} />
              <Route
                path="/inspections"
                element={<PeriodicInspections role={currentUser.role} />}
              />
              <Route path="/lab-requests" element={<LabRequests role={currentUser.role} />} />
              <Route
                path="/out-of-calibration"
                element={<OutOfCalibration role={currentUser.role} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        )}
      </HashRouter>
    </CalibrationProvider>
  );
}