import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, GraduationCap, Mail, Phone, Calendar, BookOpen } from 'lucide-react';
import { studentService } from '../../../services/studentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import DataTable from '../../../components/tables/DataTable';
import { formatDate } from '../../../utils/formatDate';

const statusColors = { Active: '#10b981', Inactive: '#6b7280', Graduated: '#3b82f6', Suspended: '#ef4444', Withdrawn: '#f59e0b' };
const enrollStatusColors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444', Withdrawn: '#6b7280', Completed: '#3b82f6' };

const Detail = ({ label, value }) => (
  <div>
    <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 2 }}>{label}</p>
    <p style={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>{value || '—'}</p>
  </div>
);

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      studentService.getById(id),
      studentService.getEnrollments(id),
    ]).then(([{ data: sd }, { data: ed }]) => {
      setStudent(sd.data.student);
      setEnrollments(ed.data.enrollments);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <AdminLayout><Loader /></AdminLayout>;
  if (!student) return <AdminLayout><p>Student not found.</p></AdminLayout>;

  const enrollColumns = [
    { key: 'code', header: 'Course', render: r => <span>{r.course?.name} <span style={{ color: '#9ca3af', fontSize: 12 }}>({r.course?.code})</span></span> },
    { key: 'academicYear', header: 'Year / Semester', render: r => `${r.academicYear} — ${r.semester}` },
    { key: 'status', header: 'Status', render: r => <span style={{ background: enrollStatusColors[r.status] + '20', color: enrollStatusColors[r.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.status}</span> },
    { key: 'enrolledAt', header: 'Enrolled', render: r => formatDate(r.enrolledAt) },
  ];

  return (
    <AdminLayout>
      <PageHeader title={`${student.firstName} ${student.lastName}`} subtitle={student.registrationNumber}
        actions={<Button icon={Pencil} onClick={() => navigate(`/admin/students/${id}/edit`)}>Edit Student</Button>} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#e0e7f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap size={28} color="#1e3a5f" />
              </div>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>{student.firstName} {student.lastName}</h3>
                <p style={{ fontSize: 13, color: '#6b7280' }}>{student.programme}</p>
                <span style={{ background: statusColors[student.status] + '20', color: statusColors[student.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, display: 'inline-block', marginTop: 4 }}>{student.status}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <Detail label="Email" value={student.email} />
              <Detail label="Phone" value={student.phoneNumber} />
              <Detail label="Gender" value={student.gender} />
              <Detail label="Date of Birth" value={formatDate(student.dateOfBirth)} />
              <Detail label="Department" value={student.department?.name} />
              <Detail label="Academic Year" value={student.academicYear} />
              <Detail label="Admission Date" value={formatDate(student.admissionDate)} />
              <Detail label="Address" value={student.address} />
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>Account Info</p>
            <Detail label="Registration #" value={student.registrationNumber} />
            <Detail label="Student ID" value={student._id} />
            <Detail label="Profile Created" value={formatDate(student.createdAt)} />
            <Detail label="Login Account" value={student.user ? 'Active' : 'Not created'} />
            <Detail label="Last Login" value={student.user?.lastLoginAt ? formatDate(student.user.lastLoginAt) : 'Never'} />
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
            <p style={{ fontWeight: 600, fontSize: 15 }}>Enrollment History <span style={{ color: '#9ca3af', fontSize: 13, fontWeight: 400 }}>({enrollments.length})</span></p>
          </div>
          <DataTable columns={enrollColumns} data={enrollments} emptyMessage="No enrollments on record." />
        </div>
      </div>
    </AdminLayout>
  );
}
