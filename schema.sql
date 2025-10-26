-- Student Attendance Management System Database Schema
-- This script sets up the database, tables, sample data, and useful database objects.

-- Drop existing database if it exists to ensure a clean setup
DROP DATABASE IF EXISTS attendance_system;
CREATE DATABASE attendance_system;
USE attendance_system;

-- --------------------------------------------------------
-- Table structure for table `users`
-- Stores login credentials and roles for all system users.
-- --------------------------------------------------------
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'faculty', 'student') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table structure for table `faculty`
-- Stores detailed information about faculty members.
-- --------------------------------------------------------
CREATE TABLE faculty (
    faculty_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    phone VARCHAR(15),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table structure for table `students`
-- Stores detailed information about students.
-- --------------------------------------------------------
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    enrollment_no VARCHAR(20) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    phone VARCHAR(15),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table structure for table `courses`
-- Stores information about courses offered.
-- --------------------------------------------------------
CREATE TABLE courses (
    course_id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    faculty_id INT,
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- Table structure for table `attendance`
-- The main table to record attendance for each student in each course.
-- --------------------------------------------------------
CREATE TABLE attendance (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'Late') NOT NULL,
    marked_by INT NOT NULL,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
    FOREIGN KEY (marked_by) REFERENCES faculty(faculty_id) ON DELETE CASCADE,
    UNIQUE KEY unique_attendance (student_id, course_id, attendance_date)
);

-- --------------------------------------------------------
-- Sample Data Insertion
-- --------------------------------------------------------

-- Insert sample users (password: 'password123' for all, hashed using BCRYPT)
INSERT INTO users (username, password, role) VALUES
('admin', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'admin'),
('prof.sharma', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'faculty'),
('prof.kumar', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'faculty'),
('rahul.verma', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'student'),
('priya.singh', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'student'),
('amit.patel', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'student'),
('sneha.reddy', '$2a$10$25vspBmYtP4yrLuGcG.ZMOWnMsdnqozmg1K87L5nBCcZlePYv6LVy', 'student');

-- Insert sample faculty
INSERT INTO faculty (user_id, name, email, department, phone) VALUES
(2, 'Dr. Rajesh Sharma', 'rajesh.sharma@college.edu', 'Computer Science', '9876543210'),
(3, 'Prof. Anita Kumar', 'anita.kumar@college.edu', 'Computer Science', '9876543211');

-- Insert sample students
INSERT INTO students (user_id, name, email, enrollment_no, department, semester, phone) VALUES
(4, 'Rahul Verma', 'rahul.verma@student.edu', 'CS2021001', 'Computer Science', 5, '9876543220'),
(5, 'Priya Singh', 'priya.singh@student.edu', 'CS2021002', 'Computer Science', 5, '9876543221'),
(6, 'Amit Patel', 'amit.patel@student.edu', 'CS2021003', 'Computer Science', 5, '9876543222'),
(7, 'Sneha Reddy', 'sneha.reddy@student.edu', 'CS2021004', 'Computer Science', 5, '9876543223');

-- Insert sample courses (Assigning faculty_id based on inserted faculty)
INSERT INTO courses (course_code, course_name, department, semester, faculty_id) VALUES
('CS501', 'Database Management Systems', 'Computer Science', 5, 1),
('CS502', 'Operating Systems', 'Computer Science', 5, 2),
('CS503', 'Computer Networks', 'Computer Science', 5, 1),
('CS504', 'Software Engineering', 'Computer Science', 5, 2);

-- Insert sample attendance records
INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by) VALUES
-- DBMS Course attendance for Dr. Sharma (faculty_id=1)
(1, 1, '2024-09-01', 'Present', 1),
(2, 1, '2024-09-01', 'Present', 1),
(3, 1, '2024-09-01', 'Absent', 1),
(4, 1, '2024-09-01', 'Present', 1),
(1, 1, '2024-09-03', 'Present', 1),
(2, 1, '2024-09-03', 'Late', 1),
(3, 1, '2024-09-03', 'Present', 1),
(4, 1, '2024-09-03', 'Present', 1),
-- OS Course attendance for Prof. Kumar (faculty_id=2)
(1, 2, '2024-09-02', 'Present', 2),
(2, 2, '2024-09-02', 'Present', 2),
(3, 2, '2024-09-02', 'Present', 2),
(4, 2, '2024-09-02', 'Absent', 2);


-- --------------------------------------------------------
-- Views for simplified reporting
-- --------------------------------------------------------

-- View for student attendance summary percentage
CREATE OR REPLACE VIEW student_attendance_summary AS
SELECT 
    s.student_id,
    s.name,
    s.enrollment_no,
    c.course_id,
    c.course_code,
    c.course_name,
    (SELECT f.name FROM faculty f WHERE f.faculty_id = c.faculty_id) as faculty_name,
    (SELECT COUNT(DISTINCT a.attendance_date) FROM attendance a WHERE a.course_id = c.course_id) as total_classes,
    SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_count,
    SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_count,
    SUM(CASE WHEN a.status = 'Late' THEN 1 ELSE 0 END) as late_count,
    ROUND(
        (SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) * 100.0) / 
        (SELECT COUNT(DISTINCT att.attendance_date) FROM attendance att WHERE att.course_id = c.course_id)
    , 2) as attendance_percentage
FROM students s
JOIN attendance a ON s.student_id = a.student_id
JOIN courses c ON a.course_id = c.course_id
GROUP BY s.student_id, c.course_id;

select * from student_attendance_summary;