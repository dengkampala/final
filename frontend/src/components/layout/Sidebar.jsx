import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, ClipboardList,
  Bell, Settings, LogOut, Building2, BarChart3, Shield, User, Award, UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../../services/api';

const Logo = () => (
  <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 36, height: 36, background: '#f59e0b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <GraduationCap size={20} color="#1e3a5f" />
      </div>
      <div>
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>CAMPUS360</p>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>University System</p>
      </div>
    </div>
  </div>
);

const SectionLabel = ({ label }) => (
  <p style={{ padding: '16px 20px 6px', fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{label}</p>
);

const NavItem = ({ to, icon: Icon, label, onClick, badge }) => {
  const base = {
    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 16px',
    margin: '1px 8px', borderRadius: 7, fontSize: 13.5, fontWeight: 500,
    color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'all 0.15s', cursor: 'pointer',
  };
  const content = (
    <>
      <Icon size={17} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{ background: '#ef4444', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </>
  );
  if (onClick) return (
    <button onClick={onClick} style={{ ...base, background: 'none', border: 'none', width: 'calc(100% - 16px)' }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}>
      {content}
    </button>
  );
  return (
    <NavLink to={to} style={({ isActive }) => ({ ...base, background: isActive ? 'rgba(255,255,255,0.15)' : 'none', color: isActive ? '#fff' : 'rgba(255,255,255,0.7)' })}>
      {content}
    </NavLink>
  );
};

export function AdminSidebar({ collapsed }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPending = () => {
      api.get('/users/pending')
        .then(({ data }) => setPendingCount(data.data.count || 0))
        .catch(() => {});
    };
    fetchPending();
    // Refresh every 30 seconds
    const interval = setInterval(fetchPending, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside style={{ width: collapsed ? 0 : 260, background: '#1e3a5f', height: '100vh', position: 'fixed', top: 0, left: 0, overflow: collapsed ? 'hidden' : 'auto', transition: 'width 0.25s', zIndex: 200, flexShrink: 0 }}>
      <Logo />
      <nav style={{ padding: '8px 0', paddingBottom: 24 }}>
        <SectionLabel label="Main" />
        <NavItem to="/admin/dashboard" icon={LayoutDashboard} label="Dashboard" />

        <SectionLabel label="Academic Management" />
        <NavItem to="/admin/students" icon={GraduationCap} label="Students" />
        <NavItem to="/admin/departments" icon={Building2} label="Departments" />
        <NavItem to="/admin/courses" icon={BookOpen} label="Courses" />
        <NavItem to="/admin/enrollments" icon={ClipboardList} label="Enrollments" />

        <SectionLabel label="Administration" />
        <NavItem to="/admin/pending-registrations" icon={UserCheck} label="Pending Registrations" badge={pendingCount} />
        <NavItem to="/admin/users" icon={Users} label="User Management" />
        <NavItem to="/admin/notifications" icon={Bell} label="Notifications" />
        <NavItem to="/admin/audit-logs" icon={Shield} label="Audit Logs" />
        <NavItem to="/admin/reports" icon={BarChart3} label="Reports & Analytics" />

        <SectionLabel label="System" />
        <NavItem to="/admin/settings" icon={Settings} label="Settings & Profile" />
        <NavItem icon={LogOut} label="Logout" onClick={async () => { await logout(); navigate('/login'); }} />
      </nav>
    </aside>
  );
}

export function StudentSidebar({ collapsed }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside style={{ width: collapsed ? 0 : 260, background: '#1e3a5f', height: '100vh', position: 'fixed', top: 0, left: 0, overflow: collapsed ? 'hidden' : 'auto', transition: 'width 0.25s', zIndex: 200, flexShrink: 0 }}>
      <Logo />
      <nav style={{ padding: '8px 0', paddingBottom: 24 }}>
        <SectionLabel label="Main" />
        <NavItem to="/student/dashboard" icon={LayoutDashboard} label="My Dashboard" />

        <SectionLabel label="Academics" />
        <NavItem to="/student/courses" icon={BookOpen} label="My Courses" />
        <NavItem to="/student/enrollments" icon={ClipboardList} label="My Enrollments" />
        <NavItem to="/student/academic-records" icon={Award} label="Academic Records" />

        <SectionLabel label="Personal" />
        <NavItem to="/student/profile" icon={User} label="My Profile" />
        <NavItem to="/student/notifications" icon={Bell} label="Notifications" />
        <NavItem to="/student/account-settings" icon={Settings} label="Account Settings" />

        <SectionLabel label="Account" />
        <NavItem icon={LogOut} label="Logout" onClick={async () => { await logout(); navigate('/login'); }} />
      </nav>
    </aside>
  );
}
