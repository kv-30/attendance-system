// components/StudentReport.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import '../styles/Report.css';

const StudentReport = ({ user, onLogout }) => {
  const [reportData, setReportData] = useState([]);
  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [user]);

  const fetchReport = async () => {
    try {
      const response = await axios.get(`/api/student-report/${user.user_id}`);
      
      if (response.data.success) {
        setReportData(response.data.report);
        setStudentName(response.data.name);
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPercentageClass = (percentage) => {
    if (percentage < 50) return 'low';
    if (percentage < 75) return 'medium';
    return 'high';
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Navbar title="My Attendance" onLogout={onLogout} showBack />
      
      <div className="container">
        <div className="card">
          <h2>Attendance Summary for {studentName}</h2>
          
          {reportData.length > 0 ? (
            <table className="report-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Faculty</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Late</th>
                  <th>Total Classes</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row, index) => (
                  <tr key={index}>
                    <td>{row.course_code}</td>
                    <td>{row.course_name}</td>
                    <td>{row.faculty_name}</td>
                    <td>{row.present_count}</td>
                    <td>{row.absent_count}</td>
                    <td>{row.late_count}</td>
                    <td>{row.total_classes}</td>
                    <td>
                      <div className="percentage-bar">
                        <div 
                          className={`percentage-fill ${getPercentageClass(row.attendance_percentage)}`}
                          style={{ width: `${row.attendance_percentage}%` }}
                        >
                          {row.attendance_percentage}%
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ textAlign: 'center', padding: '20px' }}>
              No attendance records found for you yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentReport;