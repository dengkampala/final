import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { enrollmentService } from '../../services/enrollmentService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { Award } from 'lucide-react';

const gradeColors = { A: '#10b981', B: '#3b82f6', C: '#f59e0b', D: '#f97316', E: '#ef4444', F: '#dc2626' };

export default function MyAcademicRecords() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentService.getMy()
      .then(({ data }) => setEnrollments(data.data.enrollments))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <StudentLayout><Loader /></StudentLayout>;

  // Group by academic year
  const grouped = enrollments.reduce((acc, e) => {
    const key = `${e.academicYear} — ${e.semester} Semester`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(e);
    return acc;
  }, {});

  const totalCredits = enrollments.filter(e => e.status === 'Approved' || e.status === 'Completed').reduce((sum, e) => sum + (e.course?.creditUnits || 0), 0);
  const completedCount = enrollments.filter(e => e.status === 'Completed').length;

  return (
    <StudentLayout>
      <PageHeader title="Academic Records" subtitle="Your complete academic history" />

      {enrollments.length === 0 ? (
        <EmptyState icon={Award} title="No academic records" message="Your academic records will appear here once you are enrolled in courses." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { label: 'Total Courses', value: enrollments.length },
              { label: 'Completed Courses', value: completedCount },
              { label: 'Total Credits Registered', value: totalCredits },
            ].map(stat => (
              <div key={stat.label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', textAlign: 'center' }}>
                <p style={{ fontSize: 28, fontWeight: 700, color: '#1e3a5f' }}>{stat.value}</p>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{stat.label}</p>
              </div>
            ))}
          </div>

          {/* By semester */}
          {Object.entries(grouped).reverse().map(([period, records]) => (
            <div key={period} style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
              <div style={{ padding: '14px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
                <p style={{ fontWeight: 600, color: '#111827' }}>{period}</p>
                <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{records.length} course(s) · {records.filter(r => r.status === 'Approved' || r.status === 'Completed').reduce((s, r) => s + (r.course?.creditUnits || 0), 0)} credits</p>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead><tr style={{ background: '#f9fafb' }}>
                  {['Code', 'Course Name', 'Credits', 'Status', 'Grade', 'Score'].map(h =>
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: 12, borderBottom: '1px solid #e5e7eb' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r._id} style={{ borderBottom: '1px solid #f9fafb' }}>
                      <td style={{ padding: '10px 16px' }}><span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{r.course?.code}</span></td>
                      <td style={{ padding: '10px 16px', fontWeight: 500 }}>{r.course?.name}</td>
                      <td style={{ padding: '10px 16px' }}>{r.course?.creditUnits}</td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: r.status === 'Approved' ? '#10b981' : r.status === 'Completed' ? '#3b82f6' : '#6b7280' }}>{r.status}</span>
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        {r.grade ? <span style={{ background: gradeColors[r.grade] + '20', color: gradeColors[r.grade], padding: '3px 10px', borderRadius: 20, fontWeight: 700, fontSize: 13 }}>{r.grade}</span> : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 16px', color: '#374151' }}>{r.score !== null && r.score !== undefined ? `${r.score}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

          <p style={{ fontSize: 12, color: '#9ca3af', fontStyle: 'italic', textAlign: 'center' }}>
            ℹ Grades and scores are published by the administrator. Contact your department if you have queries.
          </p>
        </div>
      )}
    </StudentLayout>
  );
}
