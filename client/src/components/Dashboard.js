// components/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';
import '../styles/Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDetails();
  }, [user]);

  const fetchUserDetails = async () => {
    try {
      const response = await axios.get(`/api/user-details/${user.user_id}`, {
        params: { role: user.role }
      });
      
      if (response.data.success) {
        setName(response.data.name);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Navbar title={`${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard`} onLogout={onLogout} />
      
      <div className="container">
        <div className="welcome-card">
          <h2>Welcome, {name}!</h2>
          <p>You are logged in as a {user.role}.</p>
        </div>
        
        <div className="dashboard-grid">
          {user.role === 'faculty' && (
            <>
              <div className="grid-item">
                <h3>Mark Attendance</h3>
                <p>Mark daily attendance for your assigned courses.</p>
                <Link to="/mark-attendance">Go to Page</Link>
              </div>
              <div className="grid-item">
                <h3>View Reports</h3>
                <p>View attendance summaries and reports for your courses.</p>
                <Link to="/faculty-report">Go to Page</Link>
              </div>
            </>
          )}
          
          {user.role === 'student' && (
            <div className="grid-item">
              <h3>My Attendance</h3>
              <p>View your detailed attendance report for all courses.</p>
              <Link to="/student-report">Go to Report</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;