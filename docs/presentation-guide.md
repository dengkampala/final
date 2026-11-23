# Presentation Guide

## Demo Script

### 1. Start the System (Pre-demo)

```bash
# Terminal 1: MongoDB
mongod --dbpath /path/to/data

# Terminal 2: Backend
cd backend && npm run dev

# Terminal 3: Frontend
cd frontend && npm run dev
```

### 2. Admin Experience (5 minutes)

1. Open `http://localhost:5173` → redirects to login
2. Login as admin: `admin@campus360.edu` / `Admin@123456`
3. Show admin dashboard with real statistics (4 students, 4 departments, 7 courses, 6 enrollments)
4. Navigate to Students → show search, filter, pagination
5. Click a student → show profile + enrollment history
6. Create a new student (with account creation checkbox)
7. Navigate to Departments → show course/student counts
8. Navigate to Enrollments → show filtering by status
9. Navigate to User Management → show role badges
10. Navigate to Reports → show charts with real data
11. Navigate to Audit Logs → show recorded actions

### 3. Student Experience (3 minutes)

1. Logout from admin
2. Login as student: `alice@student.campus360.edu` / `Student@123`
3. Show student dashboard (different sidebar, no admin stats)
4. Navigate to My Courses → show enrolled courses
5. Navigate to My Enrollments → show enrollment history, demonstrate withdraw
6. Navigate to Academic Records → show semester grouping
7. Navigate to My Profile → show which fields are editable vs read-only
8. Navigate to Account Settings → show password change form

### 4. Security Demonstration (2 minutes)

1. While logged in as student, try navigating to `/admin/dashboard` in URL
2. Show the "Access Denied" page
3. Open browser dev tools → Network tab
4. Show that API calls to admin endpoints return 403 Forbidden
5. Explain: backend independently enforces permissions regardless of frontend navigation

### Key Talking Points

- Two completely separate portals, not one dashboard with a different heading
- All statistics come from real MongoDB aggregation queries
- Students can only see their own data — enforced server-side
- Passwords are bcrypt-hashed, never stored or transmitted in plaintext
- Audit trail records all administrative actions
- Rate limiting prevents brute-force attacks on login
