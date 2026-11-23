import { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import { enrollmentService } from '../../services/enrollmentService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatDate';
import { ENROLLMENT_STATUSES } from '../../utils/constants';
import toast from 'react-hot-toast';

const statusColors = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444', Withdrawn: '#6b7280', Completed: '#3b82f6' };

export default function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawId, setWithdrawId] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [filter, setFilter] = useState('');

  const load = () => {
    setLoading(true);
    enrollmentService.getMy()
      .then(({ data }) => setEnrollments(data.data.enrollments))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await enrollmentService.update(withdrawId, { status: 'Withdrawn' });
      toast.success('Enrollment withdrawn');
      setWithdrawId(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to withdraw'); }
    finally { setWithdrawing(false); }
  };

  const filtered = filter ? enrollments.filter(e => e.status === filter) : enrollments;

  const columns = [
    { key: 'course', header: 'Course', render: r => (
      <div>
        <p style={{ fontWeight: 600, fontSize: 13 }}>{r.course?.name}</p>
        <p style={{ fontSize: 12, color: '#6b7280' }}>{r.course?.code} · {r.course?.creditUnits} credits</p>
      </div>
    )},
    { key: 'dept', header: 'Department', render: r => r.course?.department?.name || '—' },
    { key: 'period', header: 'Period', render: r => `${r.semester} · ${r.academicYear}` },
    { key: 'status', header: 'Status', render: r => <span style={{ background: statusColors[r.status] + '20', color: statusColors[r.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.status}</span> },
    { key: 'enrolledAt', header: 'Enrolled', render: r => formatDate(r.enrolledAt) },
    { key: 'actions', header: '', render: r => (
      r.status !== 'Withdrawn' && r.status !== 'Completed' ? (
        <button onClick={() => setWithdrawId(r._id)} style={{ fontSize: 12, color: '#ef4444', background: 'none', border: '1px solid #ef4444', borderRadius: 6, padding: '3px 10px', cursor: 'pointer' }}>
          Withdraw
        </button>
      ) : null
    )},
  ];

  return (
    <StudentLayout>
      <PageHeader title="My Enrollments" subtitle={`${enrollments.length} total enrollment(s)`} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
          <select value={filter} onChange={e => setFilter(e.target.value)}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Statuses</option>
            {ENROLLMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No enrollments found." />
      </div>
      <ConfirmDialog isOpen={!!withdrawId} onClose={() => setWithdrawId(null)} onConfirm={handleWithdraw}
        title="Withdraw Enrollment" message="Are you sure you want to withdraw from this course? This action can only be reversed by an administrator."
        confirmText="Withdraw" danger loading={withdrawing} />
    </StudentLayout>
  );
}
