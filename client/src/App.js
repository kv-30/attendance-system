// App.js - Main React Application
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import MarkAttendance from './components/MarkAttendance';
import FacultyReport from './components/FacultyReport';
import StudentReport from './components/StudentReport';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (check localStorage or session)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/mark-attendance" 
          element={user?.role === 'faculty' ? <MarkAttendance user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/faculty-report" 
          element={user?.role === 'faculty' ? <FacultyReport user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/student-report" 
          element={user?.role === 'student' ? <StudentReport user={user} onLogout={handleLogout} /> : <Navigate to="/dashboard" />} 
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;