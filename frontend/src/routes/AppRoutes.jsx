import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

// Auth pages
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Unauthorized from '../pages/auth/Unauthorized';
import Register from '../pages/auth/Register';
import NotFound from '../pages/NotFound';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import StudentList from '../pages/admin/students/StudentList';
import StudentDetails from '../pages/admin/students/StudentDetails';
import StudentForm from '../pages/admin/students/StudentForm';
import DepartmentList from '../pages/admin/departments/DepartmentList';
import DepartmentForm from '../pages/admin/departments/DepartmentForm';
import CourseList from '../pages/admin/courses/CourseList';
import CourseForm from '../pages/admin/courses/CourseForm';
import EnrollmentList from '../pages/admin/enrollments/EnrollmentList';
import EnrollmentForm from '../pages/admin/enrollments/EnrollmentForm';
import UserList from '../pages/admin/users/UserList';
import PendingRegistrations from '../pages/admin/users/PendingRegistrations';
import Reports from '../pages/admin/reports/Reports';
import AdminNotifications from '../pages/admin/notifications/Notifications';
import AuditLogs from '../pages/admin/audit-logs/AuditLogs';
import AdminSettings from '../pages/admin/settings/Settings';

// Student pages
import StudentDashboard from '../pages/student/StudentDashboard';
import MyProfile from '../pages/student/MyProfile';
import MyCourses from '../pages/student/MyCourses';
import MyEnrollments from '../pages/student/MyEnrollments';
import MyAcademicRecords from '../pages/student/MyAcademicRecords';
import MyNotifications from '../pages/student/MyNotifications';
import AccountSettings from '../pages/student/AccountSettings';

const AdminRoute = ({ children }) => (
  <ProtectedRoute><RoleRoute role="admin">{children}</RoleRoute></ProtectedRoute>
);

const StudentRoute = ({ children }) => (
  <ProtectedRoute><RoleRoute role="student">{children}</RoleRoute></ProtectedRoute>
);

export default function AppRoutes() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Root redirect — wait for auth to settle first */}
      <Route path="/" element={
        loading
          ? null
          : user
            ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />
            : <Navigate to="/login" replace />
      } />

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/students" element={<AdminRoute><StudentList /></AdminRoute>} />
      <Route path="/admin/students/new" element={<AdminRoute><StudentForm /></AdminRoute>} />
      <Route path="/admin/students/:id" element={<AdminRoute><StudentDetails /></AdminRoute>} />
      <Route path="/admin/students/:id/edit" element={<AdminRoute><StudentForm /></AdminRoute>} />
      <Route path="/admin/departments" element={<AdminRoute><DepartmentList /></AdminRoute>} />
      <Route path="/admin/departments/new" element={<AdminRoute><DepartmentForm /></AdminRoute>} />
      <Route path="/admin/departments/:id/edit" element={<AdminRoute><DepartmentForm /></AdminRoute>} />
      <Route path="/admin/courses" element={<AdminRoute><CourseList /></AdminRoute>} />
      <Route path="/admin/courses/new" element={<AdminRoute><CourseForm /></AdminRoute>} />
      <Route path="/admin/courses/:id/edit" element={<AdminRoute><CourseForm /></AdminRoute>} />
      <Route path="/admin/enrollments" element={<AdminRoute><EnrollmentList /></AdminRoute>} />
      <Route path="/admin/enrollments/new" element={<AdminRoute><EnrollmentForm /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><UserList /></AdminRoute>} />
      <Route path="/admin/pending-registrations" element={<AdminRoute><PendingRegistrations /></AdminRoute>} />
      <Route path="/admin/reports" element={<AdminRoute><Reports /></AdminRoute>} />
      <Route path="/admin/notifications" element={<AdminRoute><AdminNotifications /></AdminRoute>} />
      <Route path="/admin/audit-logs" element={<AdminRoute><AuditLogs /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />

      {/* Student routes */}
      <Route path="/student/dashboard" element={<StudentRoute><StudentDashboard /></StudentRoute>} />
      <Route path="/student/profile" element={<StudentRoute><MyProfile /></StudentRoute>} />
      <Route path="/student/courses" element={<StudentRoute><MyCourses /></StudentRoute>} />
      <Route path="/student/enrollments" element={<StudentRoute><MyEnrollments /></StudentRoute>} />
      <Route path="/student/academic-records" element={<StudentRoute><MyAcademicRecords /></StudentRoute>} />
      <Route path="/student/notifications" element={<StudentRoute><MyNotifications /></StudentRoute>} />
      <Route path="/student/account-settings" element={<StudentRoute><AccountSettings /></StudentRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
