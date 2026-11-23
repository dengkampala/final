# CAMPUS360 — Project Overview

## Purpose

CAMPUS360 is a University Management System that provides two distinct application experiences:

1. **Administrator Portal** — for managing academic records, students, departments, courses, enrollments, users, reports and system activities.
2. **Student Portal** — for students to access their personal academic information, courses, enrollments and notifications.

Both portals connect to the same MongoDB database with backend-enforced role-based access control.

## Key Differentiators

- Not a single dashboard with a heading change — each role has its own navigation, pages, and API permissions
- Real MongoDB data with aggregation pipelines — no hardcoded statistics
- Backend independently verifies every request — frontend navigation alone does not protect routes
- Students can only access their own records — enforced server-side, not just in the UI

## Roles

| Role | Access |
|------|--------|
| `admin` | Full CRUD on all entities, user management, reports, audit logs, system settings |
| `student` | Own profile (view + limited edit), own courses, own enrollments, own notifications, password change |

## Core Modules

### Authentication
- JWT access + refresh tokens
- bcrypt password hashing (12 rounds)
- Password recovery with time-limited hashed tokens
- Rate limiting on auth endpoints

### Academic Management
- Students: registration, search, filter, sort, pagination, profile, enrollment history
- Departments: unique codes, safe deletion with dependency checks
- Courses: unique codes, department assignment, credit units, semester tracking
- Enrollments: compound unique index (student + course + year + semester), capacity limits

### Administration
- User management with privilege escalation prevention
- Audit logging of all administrative operations
- Reports with real MongoDB aggregation data
- Notifications system

### Student Experience
- Personalized dashboard with real enrollment and notification data
- Academic records grouped by semester
- Self-service password change
- Enrollment withdrawal (approved enrollments only)
