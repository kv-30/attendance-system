// components/MarkAttendance.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import '../styles/MarkAttendance.css';

const MarkAttendance = ({ user, onLogout }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, [user]);

  useEffect(() => {
    if (selectedCourse && selectedDate) {
      fetchStudents();
    }
  }, [selectedCourse, selectedDate]);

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

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/students', {
        params: {
          course_id: selectedCourse,
          date: selectedDate
        }
      });
      
      if (response.data.success) {
        setStudents(response.data.students);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Error loading students.');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setStudents(students.map(student => 
      student.student_id === studentId ? { ...student, status } : student
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const attendanceData = students.map(student => ({
      student_id: student.student_id,
      status: student.status || 'Present'
    }));

    try {
      const response = await axios.post('/api/mark-attendance', {
        course_id: selectedCourse,
        attendance_date: selectedDate,
        attendance: attendanceData,
        faculty_id: user.user_id
      });

      if (response.data.success) {
        setMessage('Attendance marked successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError(response.data.message || 'Error marking attendance.');
      }
    } catch (error) {
      console.error('Error marking attendance:', error);
      setError('Error marking attendance. Please try again.');
    }
  };

  return (
    <div>
      <Navbar title="Mark Attendance" onLogout={onLogout} showBack />
      
      <div className="container">
        {message && <div className="message">{message}</div>}
        {error && <div className="error">{error}</div>}
        
        <div className="card">
          <h2>Select Course and Date</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="course">Course</label>
              <select
                id="course"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                required
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.course_id} value={course.course_id}>
                    {course.course_code} - {course.course_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            
            {loading && <div className="loading">Loading students...</div>}
            
            {students.length > 0 && !loading && (
              <div className="students-list">
                <h3>Student List</h3>
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(student => (
                      <tr key={student.student_id}>
                        <td>{student.enrollment_no}</td>
                        <td>{student.name}</td>
                        <td>
                          <div className="radio-group">
                            <label className="radio-label">
                              <input
                                type="radio"
                                name={`attendance_${student.student_id}`}
                                value="Present"
                                checked={student.status === 'Present' || !student.status}
                                onChange={(e) => handleAttendanceChange(student.student_id, e.target.value)}
                              />
                              Present
                            </label>
                            <label className="radio-label">
                              <input
                                type="radio"
                                name={`attendance_${student.student_id}`}
                                value="Absent"
                                checked={student.status === 'Absent'}
                                onChange={(e) => handleAttendanceChange(student.student_id, e.target.value)}
                              />
                              Absent
                            </label>
                            <label className="radio-label">
                              <input
                                type="radio"
                                name={`attendance_${student.student_id}`}
                                value="Late"
                                checked={student.status === 'Late'}
                                onChange={(e) => handleAttendanceChange(student.student_id, e.target.value)}
                              />
                              Late
                            </label>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button type="submit" className="btn-submit">Submit Attendance</button>
              </div>
            )}
            
            {students.length === 0 && !loading && selectedCourse && selectedDate && (
              <p style={{ textAlign: 'center', padding: '20px' }}>
                No students found for this course.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default MarkAttendance;