// components/FacultyReport.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import '../styles/Report.css';

const FacultyReport = ({ user, onLogout }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, [user]);

  useEffect(() => {
    if (selectedCourse) {
      fetchReport();
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`/api/faculty-courses/${user.user_id}`);
      if (response.data.success) {
        setCourses(response.data.courses);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/faculty-report', {
        params: { course_id: selectedCourse }
      });
      
      if (response.data.success) {
        setReportData(response.data.report);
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

  return (
    <div>
      <Navbar title="Attendance Reports" onLogout={onLogout} showBack />
      
      <div className="container">
        <div className="card">
          <div className="form-group">
            <label htmlFor="course">Select a Course to View Report</label>
            <select
              id="course"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="">-- Select Course --</option>
              {courses.map(course => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_code} - {course.course_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {loading && <div className="loading">Loading report...</div>}
        
        {selectedCourse && reportData.length > 0 && !loading && (
          <div className="card">
            <h2>Attendance Summary</h2>
            <table className="report-table">
              <thead>
                <tr>
                  <th>Enrollment No</th>
                  <th>Student Name</th>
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
                    <td>{row.enrollment_no}</td>
                    <td>{row.name}</td>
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
          </div>
        )}
        
        {selectedCourse && reportData.length === 0 && !loading && (
          <div className="card">
            <p style={{ textAlign: 'center', padding: '20px' }}>
              No attendance has been marked for this course yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyReport;