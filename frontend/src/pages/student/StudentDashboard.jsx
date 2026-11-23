import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardList, Bell, User, Award, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { enrollmentService } from '../../services/enrollmentService';
import { notificationService } from '../../services/reportService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/common/Button';
import { timeAgo, formatDate } from '../../utils/formatDate';

const statusColors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444', Withdrawn: '#6b7280', Completed: '#3b82f6' };

const QuickCard = ({ label, value, icon: Icon, color, onClick }) => (
  <div onClick={onClick} style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16, border: '1px solid #f3f4f6', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', cursor: onClick ? 'pointer' : 'default', transition: 'transform 0.15s', flex: 1 }}
    onMouseEnter={e => { if (onClick) e.currentTarget.style.transform = 'translateY(-2px)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
    <div style={{ width: 48, height: 48, borderRadius: 10, background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={22} color={color} />
    </div>
    <div>
      <p style={{ fontSize: 22, fontWeight: 700, color: '#111827', lineHeight: 1.1 }}>{value ?? '—'}</p>
      <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{label}</p>
    </div>
  </div>
);

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      enrollmentService.getMy(),
      notificationService.getAll({ limit: 5 }),
      notificationService.getUnreadCount(),
    ]).then(([{ data: ed }, { data: nd }, { data: uc }]) => {
      setEnrollments(ed.data.enrollments);
      setNotifications(nd.data);
      setUnread(uc.data.count);
    }).finally(() => setLoading(false));
  }, []);

  const student = user?.studentProfile;
  const activeEnrollments = enrollments.filter(e => e.status === 'Approved');

  return (
    <StudentLayout>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's your academic overview"
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <QuickCard label="Enrolled Courses" value={activeEnrollments.length} icon={BookOpen} color="#1e3a5f" onClick={() => navigate('/student/courses')} />
          <QuickCard label="Total Enrollments" value={enrollments.length} icon={ClipboardList} color="#f59e0b" onClick={() => navigate('/student/enrollments')} />
          <QuickCard label="Unread Notifications" value={unread} icon={Bell} color="#ef4444" onClick={() => navigate('/student/notifications')} />
        </div>

        {/* Student info card */}
        {student && (
          <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5490 100%)', borderRadius: 12, padding: 24, color: '#fff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap size={28} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 20, fontWeight: 700 }}>{user?.name}</p>
                <p style={{ opacity: 0.8, fontSize: 14 }}>{student?.registrationNumber || 'No registration number'}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 13, opacity: 0.7 }}>Department</p>
                <p style={{ fontWeight: 600 }}>{student?.department?.name || '—'}</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
              {[
                ['Programme', student?.programme],
                ['Academic Year', student?.academicYear],
                ['Status', student?.status],
              ].map(([label, val]) => (
                <div key={label}>
                  <p style={{ fontSize: 12, opacity: 0.6 }}>{label}</p>
                  <p style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{val || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Recent Enrollments */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{ fontWeight: 600, fontSize: 15 }}>Recent Enrollments</p>
              <button onClick={() => navigate('/student/enrollments')} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>View all</button>
            </div>
            {enrollments.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: 13 }}>No enrollments yet.</p>
            ) : enrollments.slice(0, 5).map(e => (
              <div key={e._id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f9fafb' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e0e7f7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <BookOpen size={16} color="#1e3a5f" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{e.course?.name}</p>
                  <p style={{ fontSize: 12, color: '#6b7280' }}>{e.course?.code} · {e.semester} {e.academicYear}</p>
                </div>
                <span style={{ background: statusColors[e.status] + '20', color: statusColors[e.status], padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, flexShrink: 0 }}>{e.status}</span>
              </div>
            ))}
          </div>

          {/* Notifications */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{ fontWeight: 600, fontSize: 15 }}>Recent Notifications</p>
              <button onClick={() => navigate('/student/notifications')} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>View all</button>
            </div>
            {notifications.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: 13 }}>No notifications yet.</p>
            ) : notifications.map(n => (
              <div key={n._id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid #f9fafb', background: n.isRead ? 'none' : '#f0f7ff', margin: '0 -20px', padding: '10px 20px' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: n.isRead ? '#d1d5db' : '#3b82f6', marginTop: 6, flexShrink: 0 }} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{n.title}</p>
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 1 }}>{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 14 }}>Quick Actions</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button variant="outline" icon={User} size="sm" onClick={() => navigate('/student/profile')}>My Profile</Button>
            <Button variant="outline" icon={BookOpen} size="sm" onClick={() => navigate('/student/courses')}>My Courses</Button>
            <Button variant="outline" icon={ClipboardList} size="sm" onClick={() => navigate('/student/enrollments')}>My Enrollments</Button>
            <Button variant="outline" icon={Award} size="sm" onClick={() => navigate('/student/academic-records')}>Academic Records</Button>
            <Button variant="outline" icon={Bell} size="sm" onClick={() => navigate('/student/notifications')}>Notifications</Button>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
