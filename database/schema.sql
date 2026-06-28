-- MySQL Schema for Student Course Management System

CREATE DATABASE IF NOT EXISTS smsdb;
USE smsdb;

-- 1. Admins table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    fullname VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Faculty table
CREATE TABLE IF NOT EXISTS faculty (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id VARCHAR(50) NOT NULL UNIQUE,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    contact VARCHAR(20) NOT NULL,
    photo_url VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Students table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    roll_number VARCHAR(50) NOT NULL UNIQUE,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    date_of_birth DATE NOT NULL,
    branch VARCHAR(50) NOT NULL,
    location VARCHAR(100) NOT NULL,
    contact VARCHAR(20) NOT NULL,
    photo_url VARCHAR(255),
    academic_year VARCHAR(20) DEFAULT '2025-2026',
    semester INT DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Courses table
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(50) NOT NULL UNIQUE,
    course_name VARCHAR(100) NOT NULL,
    credits INT NOT NULL,
    department VARCHAR(100) NOT NULL,
    faculty_id INT,
    FOREIGN KEY (faculty_id) REFERENCES faculty(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date DATE NOT NULL,
    UNIQUE KEY unique_student_course (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(10) NOT NULL, -- 'PRESENT' or 'ABSENT'
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Exams table
CREATE TABLE IF NOT EXISTS exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    exam_name VARCHAR(100) NOT NULL,
    exam_date DATE NOT NULL,
    total_marks INT NOT NULL,
    exam_type VARCHAR(20) NOT NULL, -- 'INTERNAL' or 'SEMESTER'
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Results table
CREATE TABLE IF NOT EXISTS results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    exam_id INT NOT NULL,
    marks_obtained INT NOT NULL,
    grade VARCHAR(5) NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Fees table
CREATE TABLE IF NOT EXISTS fees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    fee_type VARCHAR(50) NOT NULL, -- 'TUITION', 'HOSTEL', 'TRANSPORT', 'LIBRARY'
    total_amount DOUBLE NOT NULL,
    paid_amount DOUBLE NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'PAID', 'PENDING', 'PARTIAL'
    payment_date DATE,
    receipt_number VARCHAR(100),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Hostel table
CREATE TABLE IF NOT EXISTS hostel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT UNIQUE,
    hostel_name VARCHAR(100) NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    warden_name VARCHAR(100) NOT NULL,
    warden_contact VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ALLOCATED',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Transport table
CREATE TABLE IF NOT EXISTS transport (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT UNIQUE,
    bus_route VARCHAR(100) NOT NULL,
    boarding_point VARCHAR(100) NOT NULL,
    driver_name VARCHAR(100) NOT NULL,
    driver_contact VARCHAR(20) NOT NULL,
    vehicle_number VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Library table
CREATE TABLE IF NOT EXISTS library (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    book_title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    fine_amount DOUBLE DEFAULT 0.0,
    status VARCHAR(20) NOT NULL DEFAULT 'ISSUED', -- 'ISSUED', 'RETURNED'
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    target_role VARCHAR(20) NOT NULL, -- 'ALL', 'STUDENT', 'FACULTY'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 14. Complaints table
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'IN_PROGRESS', 'RESOLVED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- SAMPLE DATA INSERTION
-- Password for all is BCrypt encoded of 'password' -> $2a$10$8.UnVuG9HHgffUDAlk8GPuae3m.F2X.L6k.8i6l6lXm6e6y6p6p6u
-- (We will also support standard string passwords in authentication logic if needed, but standard is BCrypt)
-- Let's use standard BCrypt hashes for all:
-- admin / password
-- faculty01 / password
-- student01 / password
-- --------------------------------------------------------

INSERT INTO admins (username, password, email, fullname) VALUES 
('admin', '$2b$10$UopNJ0tesoGb07gc1FHY6ekpiTmBUWcYmRCj69E5kZCjwXipS0Ena', 'admin@sms.com', 'System Administrator');

INSERT INTO faculty (faculty_id, fullname, email, password, department, designation, contact) VALUES 
('FAC001', 'Dr. Rajesh Sharma', 'rajesh.sharma@sms.com', '$2b$10$UopNJ0tesoGb07gc1FHY6ekpiTmBUWcYmRCj69E5kZCjwXipS0Ena', 'CSE', 'Professor', '9876543210'),
('FAC002', 'Prof. Sunita Verma', 'sunita.verma@sms.com', '$2b$10$UopNJ0tesoGb07gc1FHY6ekpiTmBUWcYmRCj69E5kZCjwXipS0Ena', 'ECE', 'Assistant Professor', '9876543211');

INSERT INTO students (roll_number, fullname, email, password, gender, date_of_birth, branch, location, contact, semester) VALUES 
('STD2026001', 'Amit Kumar', 'amit.kumar@sms.com', '$2b$10$UopNJ0tesoGb07gc1FHY6ekpiTmBUWcYmRCj69E5kZCjwXipS0Ena', 'Male', '2004-05-15', 'CSE', 'Delhi', '8765432100', 4),
('STD2026002', 'Priya Singh', 'priya.singh@sms.com', '$2b$10$UopNJ0tesoGb07gc1FHY6ekpiTmBUWcYmRCj69E5kZCjwXipS0Ena', 'Female', '2004-09-22', 'ECE', 'Noida', '8765432101', 4);

INSERT INTO courses (course_code, course_name, credits, department, faculty_id) VALUES 
('CS401', 'Database Management Systems', 4, 'CSE', 1),
('CS402', 'Software Engineering', 3, 'CSE', 1),
('EC401', 'Microprocessors & Microcontrollers', 4, 'ECE', 2);

INSERT INTO enrollments (student_id, course_id, enrollment_date) VALUES 
(1, 1, '2026-01-10'),
(1, 2, '2026-01-10'),
(2, 3, '2026-01-10');

INSERT INTO attendance (student_id, course_id, date, status) VALUES 
(1, 1, '2026-06-01', 'PRESENT'),
(1, 1, '2026-06-02', 'PRESENT'),
(1, 1, '2026-06-03', 'ABSENT'),
(1, 1, '2026-06-04', 'PRESENT'),
(1, 2, '2026-06-01', 'PRESENT'),
(1, 2, '2026-06-02', 'PRESENT'),
(2, 3, '2026-06-01', 'PRESENT');

INSERT INTO exams (course_id, exam_name, exam_date, total_marks, exam_type) VALUES 
(1, 'Mid-Term Exam', '2026-03-15', 50, 'INTERNAL'),
(1, 'Final Semester Exam', '2026-06-15', 100, 'SEMESTER'),
(2, 'Mid-Term Exam', '2026-03-18', 50, 'INTERNAL'),
(3, 'Final Semester Exam', '2026-06-16', 100, 'SEMESTER');

INSERT INTO results (student_id, exam_id, marks_obtained, grade) VALUES 
(1, 1, 45, 'A+'),
(1, 2, 88, 'A'),
(1, 3, 40, 'B'),
(2, 4, 92, 'O');

INSERT INTO fees (student_id, fee_type, total_amount, paid_amount, due_date, status, payment_date, receipt_number) VALUES 
(1, 'TUITION', 45000.0, 45000.0, '2026-02-15', 'PAID', '2026-02-10', 'REC20260210001'),
(1, 'HOSTEL', 25000.0, 0.0, '2026-07-15', 'PENDING', NULL, NULL),
(2, 'TUITION', 45000.0, 45000.0, '2026-02-15', 'PAID', '2026-02-12', 'REC20260212002'),
(2, 'TRANSPORT', 12000.0, 6000.0, '2026-02-15', 'PARTIAL', '2026-02-12', 'REC20260212003');

INSERT INTO hostel (student_id, hostel_name, room_number, warden_name, warden_contact) VALUES 
(1, 'Netaji Boys Hostel', 'B-304', 'Mr. Ramesh Kumar', '9988776655');

INSERT INTO transport (student_id, bus_route, boarding_point, driver_name, driver_contact, vehicle_number) VALUES 
(2, 'Route 15 - Noida Sector 62', 'Sector 62 Metro Station', 'Sohan Singh', '9988776644', 'DL-1PB-1234');

INSERT INTO library (student_id, book_title, author, issue_date, due_date, status) VALUES 
(1, 'Introduction to Algorithms', 'Thomas H. Cormen', '2026-06-01', '2026-06-15', 'ISSUED'),
(2, 'Digital Design', 'M. Morris Mano', '2026-06-02', '2026-06-16', 'ISSUED');

INSERT INTO notifications (title, message, target_role) VALUES 
('End Semester Exam Timetable Out', 'The End Semester Examinations will begin on June 15th, 2026. Please download your hall tickets.', 'ALL'),
('Fee Payment Reminder', 'All students with pending hostel fees must clear their dues before July 15th, 2026.', 'STUDENT'),
('Faculty Meeting', 'A meeting is scheduled for all faculty members on June 20th at 3:00 PM in the Conference Hall.', 'FACULTY');

INSERT INTO complaints (student_id, title, description, status) VALUES 
(1, 'WiFi Connection Issue in Hostel Room B-304', 'The hostel WiFi is not working since yesterday morning. Please look into it.', 'PENDING');
