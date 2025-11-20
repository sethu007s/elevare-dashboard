-- =========================================
-- Elevare Academy Full Reset Script
-- =========================================

-- 1️⃣ Drop existing tables
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS users;

-- 2️⃣ Create users table (admin + general users)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    role_id SMALLINT DEFAULT 2, -- 1=Admin, 2=Student
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3️⃣ Create students table
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4️⃣ Create courses table
CREATE TABLE courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration_days INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5️⃣ Create enrollments table
CREATE TABLE enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'active',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 6️⃣ Create payments table
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'paid',
    payment_method VARCHAR(50) DEFAULT 'Razorpay',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- =========================================
-- 7️⃣ Seed admin user
-- Password = Admin@123 (bcrypt hash)
INSERT INTO users (email, username, password_hash, full_name, role_id, is_active)
VALUES (
    'admin@elevare.com',
    'admin',
    '$2b$12$WmWl9xC5oT/jHWn3Eo2weu6pD7UFh5snFEFxeQxR6zB/GJdKQPXB6',
    'Admin User',
    1,
    1
);

-- =========================================
-- 8️⃣ Seed demo students
-- Password = Admin@123 (bcrypt hash)
INSERT INTO students (full_name, email, username, password_hash, is_active)
VALUES
('John Doe', 'john@example.com', 'john', '$2b$12$WmWl9xC5oT/jHWn3Eo2weu6pD7UFh5snFEFxeQxR6zB/GJdKQPXB6', 1),
('Jane Smith', 'jane@example.com', 'jane', '$2b$12$WmWl9xC5oT/jHWn3Eo2weu6pD7UFh5snFEFxeQxR6zB/GJdKQPXB6', 1),
('Robert Brown', 'robert@example.com', 'robert', '$2b$12$WmWl9xC5oT/jHWn3Eo2weu6pD7UFh5snFEFxeQxR6zB/GJdKQPXB6', 1);

-- =========================================
-- 9️⃣ Seed demo courses
INSERT INTO courses (name, description, price, duration_days)
VALUES
('Primavera P6', 'Project Planning & Scheduling', 10000, 10),
('MS Project', 'Microsoft Project Basics', 8000, 7),
('Primavera Risk Analysis', 'Risk Analysis using Primavera', 7000, 5),
('Power BI for Construction', 'Dashboard & Analytics', 9000, 5),
('EOT Claims & Delay Analysis', 'Construction Claims Analysis', 12000, 7);

-- =========================================
-- 10️⃣ Seed demo enrollments
INSERT INTO enrollments (student_id, course_id, enrollment_date, status)
VALUES
(1, 1, NOW(), 'active'),
(2, 2, NOW(), 'active'),
(3, 3, NOW(), 'active');

-- =========================================
-- 11️⃣ Seed demo payments
INSERT INTO payments (student_id, course_id, amount, payment_date, status, payment_method)
VALUES
(1, 1, 10000, NOW(), 'paid', 'Razorpay'),
(2, 2, 8000, NOW(), 'paid', 'Razorpay'),
(3, 3, 7000, NOW(), 'paid', 'Razorpay');

-- =========================================
-- 12️⃣ Verify tables
SELECT * FROM users;
SELECT * FROM students;
SELECT * FROM courses;
SELECT * FROM enrollments;
SELECT * FROM payments;
