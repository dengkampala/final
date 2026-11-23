import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, BookOpen, ClipboardList, Building2, TrendingUp, UserPlus, Plus, UserCheck } from 'lucide-react';
import { reportService } from '../../services/reportService';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { formatDate, timeAgo } from '../../utils/formatDate';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#1e3a5f', '#2d5490', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

const StatCard = ({ label, value, icon: Icon, color = '#1e3a5f', sub }) => (
  <div style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 16, border: '1px solid #f3f4f6' }}>
    <div style={{ width: 52, height: 52, borderRadius: 12, background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={24} color={color} />
    </div>
    <div>
      <p style={{ fontSize: 26, fontWeight: 700, color: '#111827', lineHeight: 1.1 }}>{value ?? '—'}</p>
      <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{label}</p>
      {sub && <p style={{ fontSize: 12, color: '#10b981', marginTop: 2 }}>{sub}</p>}
    </div>
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    reportService.getDashboard()
      .then(({ data: d }) => setData(d.data))
      .catch(() => {})
      .finally(() => setLoading(false));
    // fetch pending registrations count
    import('../../services/api').then(({ default: api }) => {
      api.get('/users/pending').then(({ data }) => setPendingCount(data.data.count || 0)).catch(() => {});
    });
  }, []);

  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = data?.enrollmentsByMonth?.map(e => ({
    name: `${monthNames[e._id.month]} ${e._id.year}`,
    Enrollments: e.count,
  })) || [];

  return (
    <AdminLayout>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back — here's what's happening across your institution."
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button icon={UserPlus} onClick={() => navigate('/admin/students/new')} size="sm">Add Student</Button>
            <Button icon={Plus} variant="outline" onClick={() => navigate('/admin/departments/new')} size="sm">Add Department</Button>
          </div>
        }
      />

      {loading ? <Loader /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            <StatCard label="Total Students" value={data?.stats?.totalStudents} icon={GraduationCap} color="#1e3a5f"
              sub={`${data?.stats?.activeStudents} active`} />
            <StatCard label="Departments" value={data?.stats?.totalDepartments} icon={Building2} color="#8b5cf6" />
            <StatCard label="Courses" value={data?.stats?.totalCourses} icon={BookOpen} color="#f59e0b" />
            <StatCard label="Total Enrollments" value={data?.stats?.totalEnrollments} icon={ClipboardList} color="#10b981" />
            {pendingCount > 0 && (
              <div onClick={() => navigate('/admin/pending-registrations')} style={{ cursor: 'pointer' }}>
                <StatCard label="Pending Registrations" value={pendingCount} icon={UserCheck} color="#ef4444"
                  sub="Awaiting your approval" />
              </div>
            )}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <p style={{ fontWeight: 600, fontSize: 15, color: '#111827', marginBottom: 16 }}>Enrollment Trends</p>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="Enrollments" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: 40 }}>No enrollment data yet</p>}
            </div>

            <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <p style={{ fontWeight: 600, fontSize: 15, color: '#111827', marginBottom: 16 }}>Students by Department</p>
              {data?.studentsByDepartment?.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={data.studentsByDepartment} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, count }) => `${name}: ${count}`} labelLine={false}>
                      {data.studentsByDepartment.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: 40 }}>No department data yet</p>}
            </div>
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Recent Students */}
            <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>Recent Registrations</p>
                <button onClick={() => navigate('/admin/students')} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>View all</button>
              </div>
              {data?.recentStudents?.length > 0 ? data.recentStudents.map(s => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f9fafb' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e0e7f7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <GraduationCap size={16} color="#1e3a5f" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{s.firstName} {s.lastName}</p>
                    <p style={{ fontSize: 12, color: '#6b7280' }}>{s.registrationNumber} · {s.department?.name}</p>
                  </div>
                  <p style={{ fontSize: 11, color: '#9ca3af', flexShrink: 0 }}>{timeAgo(s.createdAt)}</p>
                </div>
              )) : <p style={{ color: '#9ca3af', fontSize: 13 }}>No students yet</p>}
            </div>

            {/* Popular Courses */}
            <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>Popular Courses</p>
                <button onClick={() => navigate('/admin/courses')} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>View all</button>
              </div>
              {data?.popularCourses?.length > 0 ? data.popularCourses.map((c, i) => (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f9fafb' }}>
                  <span style={{ width: 24, height: 24, borderRadius: '50%', background: COLORS[i % COLORS.length], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{c.name}</p>
                    <p style={{ fontSize: 12, color: '#6b7280' }}>{c.code}</p>
                  </div>
                  <span style={{ fontSize: 12, background: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>{c.count}</span>
                </div>
              )) : <p style={{ color: '#9ca3af', fontSize: 13 }}>No enrollment data yet</p>}
            </div>
          </div>

          {/* Quick actions */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111827', marginBottom: 14 }}>Quick Actions</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[
                { label: 'Add Student', path: '/admin/students/new', icon: UserPlus },
                { label: 'Add Department', path: '/admin/departments/new', icon: Building2 },
                { label: 'Add Course', path: '/admin/courses/new', icon: BookOpen },
                { label: 'Create Enrollment', path: '/admin/enrollments/new', icon: ClipboardList },
                { label: 'Pending Registrations', path: '/admin/pending-registrations', icon: UserCheck },
                { label: 'View Reports', path: '/admin/reports', icon: TrendingUp },
              ].map(a => (
                <Button key={a.path} variant="outline" icon={a.icon} size="sm" onClick={() => navigate(a.path)}>{a.label}</Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
