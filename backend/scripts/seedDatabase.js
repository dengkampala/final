/**
 * CAMPUS360 — Database Seed Script
 *
 * Seeds the database with sample departments, courses, students and enrollments.
 * Run: node scripts/seedDatabase.js
 *
 * WARNING: This will clear existing data. Use only in development.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/campus360');
  console.log('Connected to MongoDB — seeding...\n');

  // Check if data already exists — if admin is present and departments exist, skip seeding
  const existingAdmin = await User.findOne({ role: 'admin', email: 'admin@campus360.edu' });
  const existingDepts = await Department.countDocuments();
  if (existingAdmin && existingDepts >= 4) {
    console.log('Database already seeded. Skipping.\n  Admin:   admin@campus360.edu / Admin@123456\n  Student: alice@student.campus360.edu / Student@123');
    process.exit(0);
  }

  // Clear existing data
  await Promise.all([
    User.deleteMany({ role: 'student' }),
    Department.deleteMany({}),
    Course.deleteMany({}),
    Student.deleteMany({}),
    Enrollment.deleteMany({}),
  ]);
  // Ensure admin exists
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    admin = await User.create({ name: 'System Administrator', email: 'admin@campus360.edu', passwordHash: 'Admin@123456', role: 'admin' });
    console.log('Admin created: admin@campus360.edu / Admin@123456');
  }

  // Departments
  const depts = await Department.insertMany([
    { name: 'Computer Science', code: 'CS', description: 'Computing and software engineering', head: 'Prof. John Smith', createdBy: admin._id },
    { name: 'Business Administration', code: 'BA', description: 'Business management and economics', head: 'Prof. Jane Doe', createdBy: admin._id },
    { name: 'Electrical Engineering', code: 'EE', description: 'Electronics and power systems', head: 'Prof. Mark Wilson', createdBy: admin._id },
    { name: 'Mathematics', code: 'MTH', description: 'Pure and applied mathematics', head: 'Prof. Sarah Johnson', createdBy: admin._id },
  ]);
  console.log(`Created ${depts.length} departments`);

  const [cs, ba, ee, mth] = depts;

  // Courses
  const courses = await Course.insertMany([
    { code: 'CS101', name: 'Introduction to Programming', department: cs._id, creditUnits: 3, academicYear: '2024/2025', semester: 'First', lecturer: 'Dr. Alice Brown', maxEnrollment: 50, createdBy: admin._id },
    { code: 'CS201', name: 'Data Structures & Algorithms', department: cs._id, creditUnits: 4, academicYear: '2024/2025', semester: 'First', lecturer: 'Dr. Bob Green', maxEnrollment: 40, createdBy: admin._id },
    { code: 'CS301', name: 'Database Management Systems', department: cs._id, creditUnits: 3, academicYear: '2024/2025', semester: 'Second', lecturer: 'Dr. Carol White', maxEnrollment: 45, createdBy: admin._id },
    { code: 'BA101', name: 'Principles of Management', department: ba._id, creditUnits: 3, academicYear: '2024/2025', semester: 'First', lecturer: 'Dr. David Black', maxEnrollment: 60, createdBy: admin._id },
    { code: 'BA201', name: 'Financial Accounting', department: ba._id, creditUnits: 3, academicYear: '2024/2025', semester: 'Second', lecturer: 'Dr. Emily Clark', maxEnrollment: 55, createdBy: admin._id },
    { code: 'EE101', name: 'Circuit Theory', department: ee._id, creditUnits: 4, academicYear: '2024/2025', semester: 'First', lecturer: 'Dr. Frank Davis', maxEnrollment: 40, createdBy: admin._id },
    { code: 'MTH101', name: 'Calculus I', department: mth._id, creditUnits: 3, academicYear: '2024/2025', semester: 'First', lecturer: 'Dr. Grace Hall', maxEnrollment: 70, createdBy: admin._id },
  ]);
  console.log(`Created ${courses.length} courses`);

  // Students + user accounts
  const studentData = [
    { reg: 'CS/2024/001', first: 'Alice', last: 'Johnson', email: 'alice@student.campus360.edu', dept: cs._id, prog: 'BSc Computer Science', year: 'Year 1', pass: 'Student@123' },
    { reg: 'CS/2024/002', first: 'Bob', last: 'Williams', email: 'bob@student.campus360.edu', dept: cs._id, prog: 'BSc Computer Science', year: 'Year 2', pass: 'Student@123' },
    { reg: 'BA/2024/001', first: 'Carol', last: 'Davis', email: 'carol@student.campus360.edu', dept: ba._id, prog: 'BSc Business Administration', year: 'Year 1', pass: 'Student@123' },
    { reg: 'EE/2024/001', first: 'David', last: 'Miller', email: 'david@student.campus360.edu', dept: ee._id, prog: 'BSc Electrical Engineering', year: 'Year 3', pass: 'Student@123' },
  ];

  const createdStudents = [];
  for (const s of studentData) {
    const student = await Student.create({
      registrationNumber: s.reg, firstName: s.first, lastName: s.last, email: s.email,
      department: s.dept, programme: s.prog, academicYear: s.year, admissionDate: new Date(),
      status: 'Active', createdBy: admin._id,
    });
    const userAcc = await User.create({
      name: `${s.first} ${s.last}`, email: s.email, passwordHash: s.pass,
      role: 'student', studentProfile: student._id,
    });
    student.user = userAcc._id;
    await student.save();
    createdStudents.push(student);
  }
  console.log(`Created ${createdStudents.length} students with user accounts`);

  // Enrollments
  await Enrollment.insertMany([
    { student: createdStudents[0]._id, course: courses[0]._id, academicYear: '2024/2025', semester: 'First', status: 'Approved', enrolledBy: admin._id },
    { student: createdStudents[0]._id, course: courses[6]._id, academicYear: '2024/2025', semester: 'First', status: 'Approved', enrolledBy: admin._id },
    { student: createdStudents[1]._id, course: courses[1]._id, academicYear: '2024/2025', semester: 'First', status: 'Approved', enrolledBy: admin._id },
    { student: createdStudents[1]._id, course: courses[2]._id, academicYear: '2024/2025', semester: 'Second', status: 'Approved', enrolledBy: admin._id },
    { student: createdStudents[2]._id, course: courses[3]._id, academicYear: '2024/2025', semester: 'First', status: 'Approved', enrolledBy: admin._id },
    { student: createdStudents[3]._id, course: courses[5]._id, academicYear: '2024/2025', semester: 'First', status: 'Approved', enrolledBy: admin._id },
  ]);
  console.log('Created enrollments');

  console.log('\n========================================');
  console.log('  Seed complete!');
  console.log('  Admin:   admin@campus360.edu / Admin@123456');
  console.log('  Student: alice@student.campus360.edu / Student@123');
  console.log('========================================\n');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
