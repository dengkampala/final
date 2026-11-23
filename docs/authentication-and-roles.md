# Authentication and Roles

## Authentication Flow

### Login
1. User submits email + password to `POST /api/auth/login`
2. Backend fetches user from MongoDB by email (including passwordHash)
3. bcrypt compares the submitted password with the stored hash
4. If match and account is active, generates JWT access token (7d) and refresh token (30d)
5. Returns user object (without passwordHash) + tokens
6. Frontend stores tokens in localStorage, user in AuthContext

### Token Verification (every protected request)
1. Frontend attaches `Authorization: Bearer <accessToken>` header
2. `authenticate` middleware verifies the JWT signature
3. Fetches the FULL user document from MongoDB (not trusting token payload for role)
4. Checks if user is still active
5. Checks if password was changed after token was issued (`passwordChangedAt`)
6. Attaches user to `req.user` for downstream middleware/controllers

### Token Refresh
1. When access token expires (401), axios interceptor sends refresh token to `POST /api/auth/refresh`
2. Backend verifies refresh token, issues new access token
3. Frontend retries the original request with the new token
4. If refresh also fails, user is redirected to login

### Logout
1. Frontend calls `POST /api/auth/logout`
2. Backend logs the logout event to audit log
3. Frontend clears tokens from localStorage and redirects to login

## Role-Based Access Control

### Permission Matrix

| Feature | Admin | Student |
|---------|-------|---------|
| View admin dashboard | ✓ | ✗ |
| View student dashboard | ✗ | ✓ |
| Create students | ✓ | ✗ |
| View all students | ✓ | ✗ |
| Edit student records | ✓ | Limited (own profile) |
| Delete/archive students | ✓ | ✗ |
| View own profile | ✓ | ✓ |
| Manage departments | ✓ | ✗ |
| Manage courses | ✓ | ✗ |
| Create enrollments | ✓ | Self only (Pending) |
| View all enrollments | ✓ | ✗ |
| View own enrollments | ✓ | ✓ |
| Manage user accounts | ✓ | ✗ |
| View audit logs | ✓ | ✗ |
| Generate reports | ✓ | ✗ |
| View own notifications | ✓ | ✓ |
| Change own password | ✓ | ✓ |
| Change own role | ✗ | ✗ |

### How Authorization Works

```
Request → authenticate (verify JWT, fetch user from DB)
        → authorize('admin') or authorize('admin', 'student')
        → controller checks ownership for student routes
```

### Ownership Checks

For student-accessible routes, controllers verify that the requested resource belongs to the authenticated student:

```javascript
// In studentController.getStudentById
if (req.user.role === 'student') {
  if (req.params.id !== req.user.studentProfile?.toString()) {
    return sendError(res, { statusCode: 403, message: 'Access denied.' });
  }
}
```

### Privilege Escalation Prevention

- Students cannot call `PUT /api/users/:id` — blocked at middleware level
- Role changes require admin access
- The last active admin cannot be demoted or deactivated
- Students can only update permitted fields (phoneNumber, address) — not registrationNumber, department, or status

## Password Security

- **Hashing:** bcrypt with 12 rounds
- **Storage:** `passwordHash` field is `select: false` — never returned in queries by default
- **Validation:** Minimum 8 chars, requires uppercase, lowercase, and number
- **Change detection:** `passwordChangedAt` timestamp invalidates tokens issued before a password change

## Password Recovery

1. User requests reset via `POST /api/auth/forgot-password`
2. Backend generates a random 32-byte token, hashes it (SHA-256), stores hash with 1-hour expiry
3. Sends email with link containing the plain token: `/reset-password?token=...&email=...`
4. User submits new password via `POST /api/auth/reset-password` with the token
5. Backend verifies token hash, checks expiry, marks token as used, updates password
6. All tokens for that user are deleted after use

### Development Without Email

If `EMAIL_USER` / `EMAIL_PASS` are not configured, the reset link is logged to the console instead of sent via email. The response includes a `_devResetLink` field in development mode. The system never pretends an email was sent.
