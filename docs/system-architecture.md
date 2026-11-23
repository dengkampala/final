# System Architecture

## Overview

CAMPUS360 follows a client-server architecture with a clear separation of concerns:

```
┌─────────────────┐     HTTP/JSON      ┌─────────────────┐     Mongoose     ┌──────────┐
│   React Frontend │ ←──────────────→ │  Express Backend  │ ←─────────────→ │ MongoDB  │
│   (Vite :5173)   │                  │   (Node :5000)    │                 │  :27017   │
└─────────────────┘                   └─────────────────┘                 └──────────┘
```

## Backend Architecture

### Layered Design

```
Routes → Validators → Authenticate → Authorize → Controllers → Models → MongoDB
                                                       ↓
                                                 Audit Logger
```

### Middleware Pipeline

1. **helmet** — Security headers
2. **cors** — Origin restrictions
3. **express.json** — Body parsing (10kb limit)
4. **mongoSanitize** — NoSQL injection prevention
5. **rateLimiter** — General API rate limiting
6. **authLimiter** — Strict rate limiting on auth endpoints
7. **authenticate** — JWT verification + user lookup from DB
8. **authorize** — Role-based permission check
9. **validateRequest** — express-validator result checking

### Key Security Principles

- The backend NEVER trusts role/userId/studentId from the client body or params
- Every protected route re-fetches the user from MongoDB using the JWT's user ID
- Password hashes are `select: false` by default and never sent to the frontend
- The `passwordChangedAt` field invalidates tokens issued before a password change
- Audit logs strip sensitive keys (password, token, secret, hash) before storing metadata

## Frontend Architecture

### Routing

- `ProtectedRoute` — Checks authentication state, redirects to `/login` if unauthenticated
- `RoleRoute` — Checks the user's role, redirects to `/unauthorized` if wrong role
- After login, role-based redirect: admin → `/admin/dashboard`, student → `/student/dashboard`

### State Management

- `AuthContext` — Manages user state, login, logout, token persistence
- `api.js` — Axios instance with request/response interceptors for token attachment and auto-refresh

### Component Organization

```
components/
  common/    — Reusable UI (Button, Input, Modal, Loader, etc.)
  layout/    — Sidebar, Topbar, PageHeader, DashboardLayout
  tables/    — DataTable, TableActions
  charts/    — Recharts wrappers

layouts/
  AdminLayout.jsx    — Wraps admin pages with admin sidebar
  StudentLayout.jsx  — Wraps student pages with student sidebar
  AuthLayout.jsx      — Centered card layout for login/reset pages
```
