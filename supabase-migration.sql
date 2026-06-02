-- TheraPath Centralized PostgreSQL / Supabase Schema Definition
-- Run this script in the Supabase SQL Editor to establish all relational tables.

-- Enable Row-Level Security (RLS) support explicitly on the database
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS reminders CASCADE;
DROP TABLE IF EXISTS inquiries CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS records CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS counselors CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 1. PROFILES TABLE
CREATE TABLE profiles (
  id VARCHAR(255) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(100),
  role VARCHAR(50) NOT NULL CHECK (role IN ('User', 'Admin')),
  is_anonymous BOOLEAN DEFAULT FALSE,
  registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. COUNSELORS TABLE
CREATE TABLE counselors (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(100) NOT NULL,
  degree VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  specialization TEXT NOT NULL,
  availability TEXT NOT NULL,
  contact_info VARCHAR(255) NOT NULL,
  photo_url TEXT
);

-- 3. APPOINTMENTS TABLE
CREATE TABLE appointments (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  client_phone VARCHAR(100),
  date VARCHAR(100) NOT NULL,
  time_slot VARCHAR(100) NOT NULL,
  concern_type VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('Pending', 'Approved', 'Completed', 'Cancelled')) DEFAULT 'Pending',
  priority_level VARCHAR(50) NOT NULL CHECK (priority_level IN ('High', 'Normal')) DEFAULT 'Normal',
  notes TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  date_created TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  assigned_admin_id VARCHAR(255) REFERENCES profiles(id) ON DELETE SET NULL
);

-- 4. CLINICAL COUNSELING RECORDS TABLE
CREATE TABLE records (
  id VARCHAR(255) PRIMARY KEY,
  appointment_id VARCHAR(255) NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  client_id VARCHAR(255) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_name VARCHAR(255) NOT NULL,
  counselor_name VARCHAR(255) NOT NULL,
  counseling_type VARCHAR(100) NOT NULL,
  session_date VARCHAR(100) NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 45,
  session_notes TEXT NOT NULL,
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_date VARCHAR(100)
);

-- 5. ANNOUNCEMENTS TABLE
CREATE TABLE announcements (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('Schedule', 'Event', 'Career', 'Service')),
  priority_level VARCHAR(50) NOT NULL CHECK (priority_level IN ('High', 'Normal')) DEFAULT 'Normal',
  description TEXT NOT NULL,
  date_posted TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  expiry_date VARCHAR(100),
  admin_name VARCHAR(255) NOT NULL
);

-- 6. INQUIRIES TABLE
CREATE TABLE inquiries (
  id VARCHAR(255) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  date_submitted TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) NOT NULL CHECK (status IN ('Pending', 'Responded')) DEFAULT 'Pending',
  response TEXT,
  user_id VARCHAR(255) REFERENCES profiles(id) ON DELETE CASCADE,
  is_anonymous BOOLEAN DEFAULT FALSE
);

-- 7. FOLLOW-UP REMINDERS TABLE
CREATE TABLE reminders (
  id VARCHAR(255) PRIMARY KEY,
  client_id VARCHAR(255) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_name VARCHAR(255) NOT NULL,
  concern VARCHAR(255) NOT NULL,
  counselor_name VARCHAR(255) NOT NULL,
  last_session_date VARCHAR(100) NOT NULL,
  due_date VARCHAR(100) NOT NULL,
  priority_level VARCHAR(50) NOT NULL CHECK (priority_level IN ('High', 'Medium', 'Low')) DEFAULT 'Normal',
  status VARCHAR(50) NOT NULL CHECK (status IN ('Pending', 'Completed', 'Sent')) DEFAULT 'Pending'
);

-- 8. NOTIFICATIONS TABLE
CREATE TABLE notifications (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('Approval', 'Reminder', 'Announcement', 'Cancellation', 'System')),
  date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT FALSE
);

-- 9. CHAT SYSTEM MESSAGES TABLE
CREATE TABLE chat_messages (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_name VARCHAR(255) NOT NULL,
  sender VARCHAR(50) NOT NULL CHECK (sender IN ('User', 'Counselor')),
  text TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


-- INSERT INITIAL PROUD DATASEED OPTIONS FOR OFFLINE MOCK MODE EXCELLENCE
INSERT INTO profiles (id, full_name, email, phone, role, is_anonymous, registration_date) VALUES 
('user-1', 'Juan Dela Cruz', 'juan@example.com', '+63 912 345 6789', 'User', FALSE, '2024-01-10T08:00:00.000Z'),
('user-2', 'Maria Santos', 'maria@example.com', '+63 912 345 6791', 'User', FALSE, '2024-01-15T09:30:00.000Z'),
('admin-1', 'Dr. Aliyah Felipe', 'admin@therapath.com', '+63 912 345 6788', 'Admin', FALSE, '2023-01-01T08:00:00.000Z');

INSERT INTO counselors (id, name, role, degree, email, specialization, availability, contact_info) VALUES 
('c-1', 'Dr. Aliyah Felipe', 'Guidance Counselor', 'Ph.D. in Counseling Psychology', 'admin@therapath.com', 'Academic Stress & Cognitive Coping', 'Mondays & Wednesdays: 8:00 AM - 4:00 PM', '+63 912 345 6788 (ext. 101)'),
('c-2', 'Dr. Erika Cruz', 'Mental Health Counselor', 'M.A. in Clinical Psychology & Career Coaching', 'erika.cruz@therapath.com', 'Career Direction & Placement Anxiety', 'Tuesdays & Thursdays: 9:00 AM - 5:00 PM', '+63 912 345 6795'),
('c-3', 'Dr. Ariel Ocampo', 'Community Wellness Counselor', 'Psy.D. in Community & Family Wellness', 'ariel.ocampo@therapath.com', 'Family Healing & Parental Guidance', 'Fridays & Saturdays: 10:00 AM - 3:00 PM', '+63 912 345 6801');

INSERT INTO appointments (id, user_id, client_name, client_email, client_phone, date, time_slot, concern_type, status, priority_level, notes, is_anonymous, date_created) VALUES 
('REF-00123', 'user-1', 'Juan Dela Cruz', 'juan@example.com', '+63 912 345 6789', '2026-06-15', '10:00 AM', 'Academic', 'Approved', 'Normal', 'Need guidance on course selection for next semester', FALSE, '2026-05-15T06:30:00.000Z'),
('REF-00124', 'user-2', 'Maria Santos', 'maria@example.com', '+63 912 345 6791', '2026-06-02', '02:00 PM', 'Career', 'Pending', 'High', 'Exploring career options after graduation', FALSE, '2026-05-24T10:20:00.000Z');

INSERT INTO records (id, appointment_id, client_id, client_name, counselor_name, counseling_type, session_date, duration_minutes, session_notes, follow_up_required, follow_up_date) VALUES 
('REC-001', 'REF-00123', 'user-1', 'Juan Dela Cruz', 'Dr. Aliyah Felipe', 'Academic', '2026-05-20', 45, 'Student is struggling with time management. Discussed strategies for prioritizing tasks and creating a study schedule. Recommended follow-up in 2 weeks.', TRUE, '2026-06-03');

INSERT INTO announcements (id, title, category, priority_level, description, date_posted, expiry_date, admin_name) VALUES 
('ann-1', 'New Counseling Hours Extended', 'Schedule', 'High', 'Starting next week, we will be extending our counseling hours. We will now be available Monday through Friday from 8:00 AM to 6:00 PM, and Saturdays from 9:00 AM to 2:00 PM.', '2026-05-20T08:00:00.000Z', '2026-07-20', 'Dr. Aliyah Felipe'),
('ann-2', 'Mental Health Awareness Week', 'Event', 'High', 'Join us for Mental Health Awareness Week from April 1 to April 5. We will be hosting interactive workshops, wellness seminars, and private mini-sessions. All community members are welcome.', '2026-05-18T10:00:00.000Z', '2026-07-06', 'Dr. Aliyah Felipe');

INSERT INTO inquiries (id, full_name, email, subject, message, date_submitted, status, response, user_id, is_anonymous) VALUES 
('inq-1', 'Sarah Anderson', 'sarah@example.com', 'Group Counseling Sessions', 'I would like to know more about the group counseling sessions. What topics are covered and how can I join? Thanks!', '2026-05-29T11:30:00.000Z', 'Pending', NULL, 'user-2', FALSE);

INSERT INTO reminders (id, client_id, client_name, concern, counselor_name, last_session_date, due_date, priority_level, status) VALUES 
('rem-1', 'user-1', 'Juan Dela Cruz', 'Time Management Issues', 'Dr. Aliyah Felipe', '2026-05-20', '2026-06-03', 'High', 'Pending');

INSERT INTO notifications (id, user_id, title, message, type, date, is_read) VALUES 
('notif-1', 'user-1', 'Appointment Confirmed', 'Your appointment has been approved and matches our calendar slot.', 'Approval', '2026-05-20T08:20:00.000Z', FALSE),
('notif-2', 'user-1', 'Reminder: Upcoming Appointment', 'You have an approved counseling appointment scheduled. Please join.', 'Reminder', '2026-05-30T16:00:00.000Z', FALSE);

INSERT INTO chat_messages (id, user_id, client_name, sender, text, timestamp) VALUES 
('m-1', 'user-1', 'Juan Dela Cruz', 'User', 'Hello counselor. I have been feeling quite overwhelmed with my university coursework lately and my exams are coming up.', '2026-05-30T09:00:00.000Z'),
('m-2', 'user-1', 'Juan Dela Cruz', 'Counselor', 'Hello Juan! Thank you for reaching out. It''s completely understandable to feel overwhelmed when exams approach. We can work together to map out a study layout and breathing exercises to manage this stress. How have you been sleeping lately?', '2026-05-30T09:15:00.000Z');
