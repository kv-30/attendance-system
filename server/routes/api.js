// server/routes/api.js - Backend API Routes
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'attendance_system',
  port: 3306
};

// Create database connection pool
const pool = mysql.createPool(dbConfig);

// Login endpoint
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.json({ success: false, message: 'Please enter both username and password.' });
  }

  try {
    const [users] = await pool.query(
      'SELECT user_id, username, password, role FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.json({ success: false, message: 'No account found with that username.' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.json({ success: false, message: 'The password you entered was not valid.' });
    }

    // Return user data (excluding password)
    res.json({
      success: true,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user details
router.get('/user-details/:user_id', async (req, res) => {
  const { user_id } = req.params;
  const { role } = req.query;

  try {
    let query, tableName;
    
    if (role === 'faculty') {
      tableName = 'faculty';
    } else if (role === 'student') {
      tableName = 'students';
    } else {
      return res.json({ success: false, message: 'Invalid role' });
    }

    const [users] = await pool.query(
      `SELECT name FROM ${tableName} WHERE user_id = ?`,
      [user_id]
    );

    if (users.length === 0) {
      return res.json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, name: users[0].name });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get faculty courses
router.get('/faculty-courses/:user_id', async (req, res) => {
  const { user_id } = req.params;

  try {
    // Get faculty_id from user_id
    const [faculty] = await pool.query(
      'SELECT faculty_id FROM faculty WHERE user_id = ?',
      [user_id]
    );

    if (faculty.length === 0) {
      return res.json({ success: false, message: 'Faculty not found' });
    }

    const faculty_id = faculty[0].faculty_id;

    // Get courses for this faculty
    const [courses] = await pool.query(
      'SELECT course_id, course_code, course_name FROM courses WHERE faculty_id = ?',
      [faculty_id]
    );

    res.json({ success: true, courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get students for a course
router.get('/students', async (req, res) => {
  const { course_id, date } = req.query;

  if (!course_id || !date) {
    return res.json({ success: false, students: [] });
  }

  try {
    // Get course details
    const [courses] = await pool.query(
      'SELECT department, semester FROM courses WHERE course_id = ?',
      [course_id]
    );

    if (courses.length === 0) {
      return res.json({ success: false, students: [] });
    }

    const { department, semester } = courses[0];

    // Get all students for that department and semester
    const [students] = await pool.query(
      'SELECT student_id, name, enrollment_no FROM students WHERE department = ? AND semester = ?',
      [department, semester]
    );

    // Get existing attendance for these students on the given date
    if (students.length > 0) {
      const studentIds = students.map(s => s.student_id);
      const placeholders = studentIds.map(() => '?').join(',');
      
      const [attendance] = await pool.query(
        `SELECT student_id, status FROM attendance WHERE course_id = ? AND attendance_date = ? AND student_id IN (${placeholders})`,
        [course_id, date, ...studentIds]
      );

      // Map attendance status to students
      const attendanceMap = {};
      attendance.forEach(record => {
        attendanceMap[record.student_id] = record.status;
      });

      students.forEach(student => {
        student.status = attendanceMap[student.student_id] || 'Present';
      });
    }

    res.json({ success: true, students });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Mark attendance
router.post('/mark-attendance', async (req, res) => {
  const { course_id, attendance_date, attendance, faculty_id } = req.body;

  if (!attendance || attendance.length === 0) {
    return res.json({ success: false, message: 'No students selected to mark attendance.' });
  }

  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    // Get faculty_id from user_id
    const [faculty] = await connection.query(
      'SELECT faculty_id FROM faculty WHERE user_id = ?',
      [faculty_id]
    );

    if (faculty.length === 0) {
      throw new Error('Faculty not found');
    }

    const facultyId = faculty[0].faculty_id;

    // Insert or update attendance records
    for (const record of attendance) {
      await connection.query(
        `INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status = VALUES(status)`,
        [record.student_id, course_id, attendance_date, record.status, facultyId]
      );
    }

    await connection.commit();
    res.json({ success: true, message: 'Attendance marked successfully!' });
  } catch (error) {
    await connection.rollback();
    console.error('Error marking attendance:', error);
    res.status(500).json({ success: false, message: 'Error marking attendance' });
  } finally {
    connection.release();
  }
});

// Get faculty report
router.get('/faculty-report', async (req, res) => {
  const { course_id } = req.query;

  if (!course_id) {
    return res.json({ success: false, report: [] });
  }

  try {
    const [report] = await pool.query(
      'SELECT * FROM student_attendance_summary WHERE course_id = ?',
      [course_id]
    );

    res.json({ success: true, report });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get student report
router.get('/student-report/:user_id', async (req, res) => {
  const { user_id } = req.params;

  try {
    // Get student details
    const [students] = await pool.query(
      'SELECT student_id, name FROM students WHERE user_id = ?',
      [user_id]
    );

    if (students.length === 0) {
      return res.json({ success: false, message: 'Student not found' });
    }

    const { student_id, name } = students[0];

    // Get attendance summary
    const [report] = await pool.query(
      'SELECT * FROM student_attendance_summary WHERE student_id = ?',
      [student_id]
    );

    res.json({ success: true, name, report });
  } catch (error) {
    console.error('Error fetching student report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;