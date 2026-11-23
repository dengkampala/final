import { useState, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import { enrollmentService } from '../../services/enrollmentService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const statusColors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444', Withdrawn: '#6b7280', Completed: '#3b82f6' };

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentService.getMy()
      .then(({ data }) => setEnrollments(data.data.enrollments.filter(e => e.status === 'Approved' || e.status === 'Completed')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <StudentLayout><Loader /></StudentLayout>;

  return (
    <StudentLayout>
      <PageHeader title="My Courses" subtitle={`${enrollments.length} course(s) enrolled`} />
      {enrollments.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" message="You are not enrolled in any courses. Contact your department for enrollment." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {enrollments.map(e => (
            <div key={e._id} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontFamily: 'monospace', background: '#e0e7ff', color: '#3730a3', padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>{e.course?.code}</span>
                <span style={{ background: statusColors[e.status] + '20', color: statusColors[e.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{e.status}</span>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 8 }}>{e.course?.name}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['Department', e.course?.department?.name],
                  ['Credit Units', e.course?.creditUnits],
                  ['Semester', `${e.semester} · ${e.academicYear}`],
                  ['Lecturer', e.course?.lecturer],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: '#9ca3af', minWidth: 90 }}>{label}:</span>
                    <span style={{ fontSize: 13, color: '#374151' }}>{val || '—'}</span>
                  </div>
                ))}
              </div>
              {e.course?.description && (
                <p style={{ fontSize: 12, color: '#6b7280', marginTop: 12, lineHeight: 1.5, borderTop: '1px solid #f3f4f6', paddingTop: 10 }}>{e.course.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
}
