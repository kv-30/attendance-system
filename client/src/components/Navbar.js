// components/Navbar.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

const Navbar = ({ title, onLogout, showBack = false }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <nav className="navbar">
      <h1>{title}</h1>
      <div className="navbar-actions">
        {showBack && (
          <button onClick={handleBack} className="back-link">
            ← Back to Dashboard
          </button>
        )}
        {!showBack && (
          <button onClick={handleLogout} className="logout-link">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;