# API Documentation

Base URL: `http://localhost:5000/api`

All responses follow this structure:
```json
{ "success": true/false, "message": "...", "data": {...}, "meta": {...} }
```

## Authentication

### POST /auth/login
**Body:** `{ "email": "...", "password": "..." }`
**Response:** `{ user: { _id, name, email, role, studentProfile }, accessToken, refreshToken }`

### POST /auth/logout
**Headers:** `Authorization: Bearer <token>`
**Response:** Success message

### GET /auth/me
**Headers:** `Authorization: Bearer <token>`
**Response:** `{ user: { ...userFields, studentProfile } }`

### POST /auth/forgot-password
**Body:** `{ "email": "..." }`
**Response:** Generic success (prevents user enumeration)

### POST /auth/reset-password
**Body:** `{ "token": "...", "email": "...", "password": "...", "confirmPassword": "..." }`
**Response:** Success message

### PUT /auth/change-password
**Headers:** `Authorization: Bearer <token>`
**Body:** `{ "currentPassword": "...", "newPassword": "...", "confirmPassword": "..." }`

## Students

### GET /students
**Auth:** admin only
**Query:** `page, limit, search, department, status, academicYear, sort`

### POST /students
**Auth:** admin only
**Body:** `{ firstName, lastName, email, registrationNumber, department, programme, academicYear, ... , createAccount?, password? }`

### GET /students/:id
**Auth:** admin or student (own profile only)

### PUT /students/:id
**Auth:** admin (all fields) or student (limited: phoneNumber, address, profileImage)

### DELETE /students/:id?action=archive|delete
**Auth:** admin only

### GET /students/:id/enrollments
**Auth:** admin or student (own only)

### GET /students/stats
**Auth:** admin only

## Departments

### GET /departments
**Auth:** any authenticated user

### POST /departments
**Auth:** admin only
**Body:** `{ name, code, description, head }`

### PUT /departments/:id
**Auth:** admin only

### DELETE /departments/:id
**Auth:** admin only (deactivates if dependencies exist)

### GET /departments/:id/students
**Auth:** admin only

### GET /departments/:id/courses
**Auth:** any authenticated user

## Courses

### GET /courses
**Auth:** any authenticated user
**Query:** `page, limit, search, department, semester, academicYear, isActive, sort`

### POST /courses
**Auth:** admin only

### PUT /courses/:id
**Auth:** admin only

### DELETE /courses/:id
**Auth:** admin only (deactivates if enrollments exist)

## Enrollments

### GET /enrollments
**Auth:** admin only
**Query:** `page, limit, student, course, status, academicYear, semester`

### GET /enrollments/my
**Auth:** student only — returns own enrollments

### POST /enrollments
**Auth:** admin or student
- Admin: status set to Approved
- Student: status set to Pending, can only enroll self
**Body:** `{ student, course, academicYear, semester, notes }`

### PUT /enrollments/:id
**Auth:** admin (all fields) or student (withdraw only)

### DELETE /enrollments/:id
**Auth:** admin only

## Users

### GET /users
**Auth:** admin only
**Query:** `page, limit, search, role, isActive`

### POST /users
**Auth:** admin only
**Body:** `{ name, email, password, role }`

### PUT /users/:id
**Auth:** admin only
- Prevents demoting/deactivating last active admin

### DELETE /users/:id
**Auth:** admin only (deactivates account)

### POST /users/:id/reset-password
**Auth:** admin only
**Body:** `{ newPassword }`

## Notifications

### GET /notifications
**Auth:** any (returns own notifications)

### GET /notifications/unread-count
**Auth:** any

### PUT /notifications/:id/read
**Auth:** owner only

### PUT /notifications/mark-all-read
**Auth:** any

### POST /notifications
**Auth:** admin only — send to any user
**Body:** `{ recipientId, title, message, type, link }`

## Reports

### GET /reports/dashboard
**Auth:** admin only — dashboard stats with aggregation

### GET /reports/students
**Auth:** admin only — total student report

### GET /reports/departments
**Auth:** admin only — department enrollment report

### GET /reports/courses
**Auth:** admin only — course enrollment report

### GET /reports/activity
**Auth:** admin only — academic activity report

### GET /reports/status
**Auth:** admin only — student status distribution

## Audit Logs

### GET /audit-logs
**Auth:** admin only
**Query:** `page, limit, entity, action, performedBy, sort`

### GET /audit-logs/stats
**Auth:** admin only — log statistics
