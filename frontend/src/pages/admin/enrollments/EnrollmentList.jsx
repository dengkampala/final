import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { enrollmentService } from '../../../services/enrollmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import TableActions from '../../../components/tables/TableActions';
import Button from '../../../components/common/Button';
import Pagination from '../../../components/common/Pagination';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate } from '../../../utils/formatDate';
import { ENROLLMENT_STATUSES, SEMESTERS } from '../../../utils/constants';
import { useDebounce } from '../../../hooks/useDebounce';
import toast from 'react-hot-toast';

const statusColors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444', Withdrawn: '#6b7280', Completed: '#3b82f6' };

export default function EnrollmentList() {
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', semester: '' });
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    enrollmentService.getAll({ page, limit: 10, ...filters })
      .then(({ data }) => { setEnrollments(data.data); setMeta(data.meta); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [page, filters]);

  const handleDelete = async () => {
    setDeleting(true);
    try { await enrollmentService.delete(deleteId); toast.success('Enrollment removed'); setDeleteId(null); load(); }
    catch { toast.error('Failed to remove enrollment'); }
    finally { setDeleting(false); }
  };

  const handleStatusUpdate = async (enrollId, status) => {
    try { await enrollmentService.update(enrollId, { status }); toast.success(`Status updated to ${status}`); load(); }
    catch { toast.error('Failed to update status'); }
  };

  const columns = [
    { key: 'student', header: 'Student', render: r => (
      <div>
        <p style={{ fontWeight: 600, fontSize: 13 }}>{r.student?.firstName} {r.student?.lastName}</p>
        <p style={{ fontSize: 12, color: '#6b7280' }}>{r.student?.registrationNumber}</p>
      </div>
    )},
    { key: 'course', header: 'Course', render: r => (
      <div>
        <p style={{ fontWeight: 600, fontSize: 13 }}>{r.course?.name}</p>
        <p style={{ fontSize: 12, color: '#6b7280' }}>{r.course?.code}</p>
      </div>
    )},
    { key: 'period', header: 'Year / Semester', render: r => `${r.academicYear} · ${r.semester}` },
    { key: 'status', header: 'Status', render: r => <span style={{ background: statusColors[r.status] + '20', color: statusColors[r.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.status}</span> },
    { key: 'enrolledAt', header: 'Enrolled', render: r => formatDate(r.enrolledAt) },
    { key: 'actions', header: '', render: r => (
      <TableActions
        onDelete={() => setDeleteId(r._id)}
        extraActions={[
          r.status === 'Pending' && { label: 'Approve', icon: () => <span>✓</span>, onClick: () => handleStatusUpdate(r._id, 'Approved') },
          r.status !== 'Completed' && r.status !== 'Withdrawn' && { label: 'Mark Complete', icon: () => <span>★</span>, onClick: () => handleStatusUpdate(r._id, 'Completed') },
        ].filter(Boolean)}
      />
    )},
  ];

  return (
    <AdminLayout>
      <PageHeader title="Enrollments" subtitle={`${meta.total} enrollments`}
        actions={<Button icon={Plus} onClick={() => navigate('/admin/enrollments/new')}>New Enrollment</Button>} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select value={filters.status} onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Statuses</option>
            {ENROLLMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.semester} onChange={e => { setFilters(f => ({ ...f, semester: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Semesters</option>
            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={enrollments} loading={loading} emptyMessage="No enrollments yet." />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Remove Enrollment" message="Are you sure you want to remove this enrollment record?" confirmText="Remove" danger loading={deleting} />
    </AdminLayout>
  );
}
