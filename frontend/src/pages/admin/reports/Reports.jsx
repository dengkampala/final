import { useState, useEffect } from 'react';
import { reportService } from '../../../services/reportService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Loader from '../../../components/common/Loader';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#1e3a5f', '#2d5490', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'];

const Card = ({ title, children }) => (
  <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
    <p style={{ fontWeight: 600, fontSize: 15, color: '#111827', marginBottom: 16 }}>{title}</p>
    {children}
  </div>
);

export default function Reports() {
  const [deptData, setDeptData] = useState([]);
  const [courseData, setCourseData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reportService.getDepartments(),
      reportService.getCourses(),
      reportService.getStatus(),
      reportService.getStudents(),
    ]).then(([d, c, s, st]) => {
      setDeptData(d.data.data);
      setCourseData(c.data.data.slice(0, 10));
      setStatusData(s.data.data);
      setStudentData(st.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><Loader /></AdminLayout>;

  const exportCSV = (data, filename) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(r => Object.values(r).join(','));
    const blob = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  };

  return (
    <AdminLayout>
      <PageHeader title="Reports & Analytics" subtitle="Institutional data reports from the live database" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Summary stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { label: 'Total Students', value: studentData?.total },
            { label: 'Active Students', value: studentData?.byStatus?.find(s => s._id === 'Active')?.count || 0 },
            { label: 'Departments', value: deptData.length },
            { label: 'Total Course Enrollments', value: courseData.reduce((s, c) => s + c.totalEnrollments, 0) },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <p style={{ fontSize: 26, fontWeight: 700, color: '#1e3a5f' }}>{stat.value ?? '—'}</p>
              <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{stat.label}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Card title="Student Status Distribution">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={90} label={({ _id, count }) => `${_id}: ${count}`} labelLine={false}>
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ color: '#9ca3af', fontSize: 13 }}>No data</p>}
          </Card>

          <Card title="Department Overview">
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptData}>
                  <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="studentCount" name="Students" fill="#1e3a5f" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="courseCount" name="Courses" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: '#9ca3af', fontSize: 13 }}>No data</p>}
          </Card>
        </div>

        <Card title="Top Courses by Enrollment">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
            <button onClick={() => exportCSV(courseData, 'course-report.csv')} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: '1px solid #1e3a5f', borderRadius: 6, padding: '4px 12px', cursor: 'pointer' }}>Export CSV</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead><tr style={{ background: '#f9fafb' }}>
                {['Code', 'Course Name', 'Total Enrollments', 'Approved', 'Completed', 'Withdrawn'].map(h =>
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#374151', borderBottom: '1px solid #e5e7eb' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {courseData.map(c => (
                  <tr key={c.courseCode} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '10px 14px' }}><span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{c.courseCode}</span></td>
                    <td style={{ padding: '10px 14px', fontWeight: 500 }}>{c.courseName}</td>
                    <td style={{ padding: '10px 14px' }}><span style={{ background: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>{c.totalEnrollments}</span></td>
                    <td style={{ padding: '10px 14px', color: '#10b981' }}>{c.approved}</td>
                    <td style={{ padding: '10px 14px', color: '#3b82f6' }}>{c.completed}</td>
                    <td style={{ padding: '10px 14px', color: '#6b7280' }}>{c.withdrawn}</td>
                  </tr>
                ))}
                {courseData.length === 0 && <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#9ca3af' }}>No enrollment data yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
