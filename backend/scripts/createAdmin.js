/**
 * CAMPUS360 — Initial Administrator Setup Script
 *
 * Run once to create the first admin account:
 *   node scripts/createAdmin.js
 *
 * You will be prompted for name, email and password via environment variables
 * or can edit the defaults below for a one-time setup.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const ADMIN_NAME  = process.env.ADMIN_NAME  || 'System Administrator';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@campus360.edu';
const ADMIN_PASS  = process.env.ADMIN_PASS  || 'Admin@123456';

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/campus360');
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      console.log(`Admin account already exists: ${ADMIN_EMAIL}`);
      console.log(`Role: ${existing.role} | Active: ${existing.isActive}`);
      process.exit(0);
    }

    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash: ADMIN_PASS,
      role: 'admin',
      isActive: true,
    });

    console.log('\n========================================');
    console.log('  CAMPUS360 Admin Account Created');
    console.log('========================================');
    console.log(`  Name  : ${admin.name}`);
    console.log(`  Email : ${admin.email}`);
    console.log(`  Role  : ${admin.role}`);
    console.log(`  ID    : ${admin._id}`);
    console.log('----------------------------------------');
    console.log('  IMPORTANT: Change the default password');
    console.log('  after your first login!');
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err.message);
    process.exit(1);
  }
}

createAdmin();
