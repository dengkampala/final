const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Student = require('../models/Student');
const Department = require('../models/Department');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus360_test';

let adminToken, studentToken, adminUser, studentUser, studentProfile;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
  await User.deleteMany({});
  await Student.deleteMany({});
  await Department.deleteMany({});

  // Create admin
  adminUser = await User.create({ name: 'Test Admin', email: 'admin@test.com', passwordHash: 'Admin@1234', role: 'admin' });

  // Create a department for the student
  const dept = await Department.create({ name: 'Test Dept', code: 'TD', createdBy: adminUser._id });

  // Create student profile
  studentProfile = await Student.create({
    registrationNumber: 'TD/2024/001', firstName: 'Test', lastName: 'Student',
    email: 'student@test.com', department: dept._id, programme: 'BSc Test',
    academicYear: 'Year 1', admissionDate: new Date(), createdBy: adminUser._id,
  });

  // Create student user account
  studentUser = await User.create({
    name: 'Test Student', email: 'student@test.com', passwordHash: 'Student@1234',
    role: 'student', studentProfile: studentProfile._id,
  });
  studentProfile.user = studentUser._id;
  await studentProfile.save();
});

afterAll(async () => {
  await User.deleteMany({});
  await Student.deleteMany({});
  await Department.deleteMany({});
  await mongoose.connection.close();
});

describe('1. Authentication', () => {
  test('Admin can log in successfully', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@1234' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.accessToken).toBeDefined();
    adminToken = res.body.data.accessToken;
  });

  test('Student can log in successfully', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'student@test.com', password: 'Student@1234' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.accessToken).toBeDefined();
    studentToken = res.body.data.accessToken;
  });

  test('Invalid credentials are rejected', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'WrongPassword' });
    expect(res.statusCode).toBe(401);
  });

  test('Inactive accounts cannot log in', async () => {
    await User.findByIdAndUpdate(adminUser._id, { isActive: false });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@1234' });
    expect(res.statusCode).toBe(401);
    await User.findByIdAndUpdate(adminUser._id, { isActive: true });
    // Re-login to refresh token
    const re = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@1234' });
    adminToken = re.body.data.accessToken;
  });

  test('Password hash is never returned in user response', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('Unauthenticated request to protected route is rejected', async () => {
    const res = await request(app).get('/api/students');
    expect(res.statusCode).toBe(401);
  });

  test('Expired/invalid tokens are rejected', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalidtoken.fake.jwt');
    expect(res.statusCode).toBe(401);
  });

  test('Logout succeeds', async () => {
    const res = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('2. Role-based access control', () => {
  test('Admin can access admin dashboard stats', async () => {
    const res = await request(app).get('/api/reports/dashboard').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  test('Student cannot access admin dashboard stats', async () => {
    const res = await request(app).get('/api/reports/dashboard').set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('Student cannot access all students list', async () => {
    const res = await request(app).get('/api/students').set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('Student cannot access all enrollments', async () => {
    const res = await request(app).get('/api/enrollments').set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('Student cannot access user management', async () => {
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test('Student cannot access audit logs', async () => {
    const res = await request(app).get('/api/audit-logs').set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test("Student cannot view another student's profile", async () => {
    // Create another student
    const dept = await Department.findOne();
    const other = await Student.create({
      registrationNumber: 'TD/2024/002', firstName: 'Other', lastName: 'Student',
      email: 'other@test.com', department: dept._id, programme: 'BSc', academicYear: 'Year 1',
      admissionDate: new Date(), createdBy: adminUser._id,
    });
    const res = await request(app)
      .get(`/api/students/${other._id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
    await Student.findByIdAndDelete(other._id);
  });

  test('Admin can view any student profile', async () => {
    const res = await request(app)
      .get(`/api/students/${studentProfile._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  test('Student cannot change their own role', async () => {
    const res = await request(app)
      .put(`/api/users/${studentUser._id}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ role: 'admin' });
    expect(res.statusCode).toBe(403);
  });
});

describe('3. Password security', () => {
  test('Passwords are stored as bcrypt hashes, not plain text', async () => {
    const user = await User.findOne({ email: 'admin@test.com' }).select('+passwordHash');
    expect(user.passwordHash).not.toBe('Admin@1234');
    expect(user.passwordHash.startsWith('$2')).toBe(true); // bcrypt prefix
    expect(user.passwordHash.length).toBeGreaterThan(50);
  });

  test('Forgot-password endpoint does not reveal user existence', async () => {
    const res1 = await request(app).post('/api/auth/forgot-password').send({ email: 'admin@test.com' });
    const res2 = await request(app).post('/api/auth/forgot-password').send({ email: 'nonexistent@test.com' });
    expect(res1.statusCode).toBe(200);
    expect(res2.statusCode).toBe(200);
    expect(res1.body.message).toBe(res2.body.message);
  });
});

describe('4. Admin CRUD operations', () => {
  test('Admin can create a department', async () => {
    const res = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Physics Department', code: 'PHY', description: 'Physics dept' });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.department.code).toBe('PHY');
  });

  test('Admin can get all departments', async () => {
    const res = await request(app).get('/api/departments').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
