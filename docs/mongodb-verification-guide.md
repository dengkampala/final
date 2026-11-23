# MongoDB Verification Guide

## How to Verify CAMPUS360 Uses Real MongoDB Data

### 1. Check MongoDB Connection

Start the backend and look for:
```
MongoDB connected: localhost
```

### 2. Verify Data in MongoDB Shell

```bash
# Open MongoDB shell
mongosh "mongodb://localhost:27017/campus360"

# Count documents
db.users.countDocuments()
db.students.countDocuments()
db.departments.countDocuments()
db.courses.countDocuments()
db.enrollments.countDocuments()
db.notifications.countDocuments()
db.auditlogs.countDocuments()

# Check that passwords are hashed (not plaintext)
db.users.find({ email: "admin@campus360.edu" })
# passwordHash should start with $2a$ or $2b$ (bcrypt)
```

### 3. Verify via API

```bash
# Login as admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@campus360.edu","password":"Admin@123456"}'

# Use the returned token to get dashboard stats
curl http://localhost:5000/api/reports/dashboard \
  -H "Authorization: Bearer <your_token>"
```

### 4. Verify Dashboard Shows Real Data

After logging in as admin, the dashboard should show:
- Total Students: 4
- Active Students: 4
- Departments: 4
- Courses: 7
- Total Enrollments: 6

These numbers come from MongoDB aggregation queries, not hardcoded values.

### 5. Verify Role-Based Access

```bash
# Login as student
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@student.campus360.edu","password":"Student@123"}'

# Student trying to access admin dashboard (should get 403)
curl http://localhost:5000/api/reports/dashboard \
  -H "Authorization: Bearer <student_token>"
# Expected: 403 Forbidden

# Student trying to view all students (should get 403)
curl http://localhost:5000/api/students \
  -H "Authorization: Bearer <student_token>"
# Expected: 403 Forbidden
```

### 6. Verify Audit Logs Are Recorded

After performing admin actions, check:
```bash
curl http://localhost:5000/api/audit-logs \
  -H "Authorization: Bearer <admin_token>"
```

You should see LOGIN, CREATE, UPDATE entries with the acting user, timestamp, and description — but never passwords or tokens in the metadata.
