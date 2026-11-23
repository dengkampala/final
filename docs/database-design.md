# Database Design

## Overview

CAMPUS360 uses MongoDB with Mongoose ODM. All collections use ObjectId references for relationships.

## Collections

### Users

```javascript
{
  _id: ObjectId,
  name: String (required, max 100),
  email: String (required, unique, lowercase),
  passwordHash: String (required, select: false),
  role: String (enum: ['admin', 'student'], required),
  isActive: Boolean (default: true),
  studentProfile: ObjectId → Student (ref),
  lastLoginAt: Date,
  passwordChangedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** email (unique), role + isActive

### Students

```javascript
{
  _id: ObjectId,
  registrationNumber: String (required, unique, uppercase),
  firstName: String (required),
  lastName: String (required),
  email: String (required, unique, lowercase),
  phoneNumber: String,
  gender: String (enum),
  dateOfBirth: Date,
  department: ObjectId → Department (ref, required),
  programme: String (required),
  academicYear: String (enum: Year 1-5, Postgraduate, required),
  admissionDate: Date (required),
  status: String (enum: Active, Inactive, Graduated, Suspended, Withdrawn),
  profileImage: String,
  address: String,
  user: ObjectId → User (ref),  // linked login account
  createdBy: ObjectId → User (ref),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** registrationNumber (unique), email (unique), department, status, academicYear
**Virtual:** `fullName` — `firstName + lastName`

### Departments

```javascript
{
  _id: ObjectId,
  name: String (required, unique),
  code: String (required, unique, uppercase),
  description: String,
  head: String,
  isActive: Boolean (default: true),
  createdBy: ObjectId → User (ref),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** name (unique), code (unique), isActive

### Courses

```javascript
{
  _id: ObjectId,
  code: String (required, unique, uppercase),
  name: String (required),
  description: String,
  department: ObjectId → Department (ref, required),
  creditUnits: Number (1-6, required),
  academicYear: String (required),
  semester: String (enum: First, Second, Summer, required),
  lecturer: String,
  maxEnrollment: Number (default 100),
  isActive: Boolean (default: true),
  createdBy: ObjectId → User (ref),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** code (unique), department, academicYear + semester, isActive

### Enrollments

```javascript
{
  _id: ObjectId,
  student: ObjectId → Student (ref, required),
  course: ObjectId → Course (ref, required),
  academicYear: String (required),
  semester: String (enum: First, Second, Summer, required),
  status: String (enum: Pending, Approved, Rejected, Withdrawn, Completed),
  grade: String (enum: A-F, nullable),
  score: Number (0-100, nullable),
  enrolledAt: Date,
  enrolledBy: ObjectId → User (ref),
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** student + course + academicYear + semester (compound unique), student, course, status, academicYear + semester

### Notifications

```javascript
{
  _id: ObjectId,
  recipient: ObjectId → User (ref, required),
  title: String (required),
  message: String (required),
  type: String (enum: enrollment, academic, system, announcement, account),
  isRead: Boolean (default: false),
  readAt: Date,
  link: String,
  createdBy: ObjectId → User (ref),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** recipient + isRead, recipient + createdAt

### AuditLogs

```javascript
{
  _id: ObjectId,
  action: String (required),
  entity: String (enum: User, Student, Department, Course, Enrollment, Notification, Settings, Auth),
  entityId: ObjectId,
  description: String,
  performedBy: ObjectId → User (ref, required),
  performedByName: String,
  performedByEmail: String,
  ipAddress: String,
  metadata: Mixed (safe snapshot — no passwords/tokens),
  status: String (enum: success, failure),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** performedBy, entity, action, createdAt

### PasswordResetTokens

```javascript
{
  _id: ObjectId,
  user: ObjectId → User (ref, required),
  tokenHash: String (required, select: false),  // SHA-256 hash of the plain token
  expiresAt: Date (required),  // TTL index auto-deletes expired tokens
  used: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:** expiresAt (TTL, expireAfterSeconds: 0), user

## Relationships

```
User ──1:1──→ Student (via studentProfile / user fields)
Student ──N:1──→ Department
Course ──N:1──→ Department
Enrollment ──N:1──→ Student
Enrollment ──N:1──→ Course
Notification ──N:1──→ User (recipient)
AuditLog ──N:1──→ User (performedBy)
PasswordResetToken ──N:1──→ User
```
