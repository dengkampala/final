import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, Filter } from 'lucide-react';
import { studentService } from '../../../services/studentService';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import TableActions from '../../../components/tables/TableActions';
import Button from '../../../components/common/Button';
import Pagination from '../../../components/common/Pagination';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate } from '../../../utils/formatDate';
import { useDebounce } from '../../../hooks/useDebounce';
import { STUDENT_STATUSES, ACADEMIC_YEARS } from '../../../utils/constants';
import toast from 'react-hot-toast';

const statusColors = { Active: '#10b981', Inactive: '#6b7280', Graduated: '#3b82f6', Suspended: '#ef4444', Withdrawn: '#f59e0b' };

export default function StudentList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', status: '', academicYear: '' });
  const [departments, setDepartments] = useState([]);
  const [archiveId, setArchiveId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    departmentService.getAll({ limit: 100 }).then(({ data }) => setDepartments(data.data || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    studentService.getAll({ page, limit: 10, search: debouncedSearch, ...filters })
      .then(({ data }) => { setStudents(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, filters]);

  const handleArchive = async () => {
    setArchiving(true);
    try {
      await studentService.archive(archiveId);
      toast.success('Student archived successfully');
      setArchiveId(null);
      setPage(1);
    } catch { toast.error('Failed to archive student'); }
    finally { setArchiving(false); }
  };

  const handleDeletePermanently = async () => {
    setDeleting(true);
    try {
      await studentService.deletePermanently(deleteId);
      toast.success('Student permanently deleted');
      setDeleteId(null);
      setStudents(prev => prev.filter(s => s._id !== deleteId));
      setMeta(prev => ({ ...prev, total: Math.max(0, prev.total - 1) }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student');
    } finally { setDeleting(false); }
  };

  // Find the student being targeted for permanent delete (for showing their name in the dialog)
  const deleteTarget = students.find(s => s._id === deleteId);

  const columns = [
    { key: 'reg', header: 'Reg. Number', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12, background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>{r.registrationNumber}</span> },
    { key: 'name', header: 'Student', render: r => (
      <div>
        <p style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{r.firstName} {r.lastName}</p>
        <p style={{ fontSize: 12, color: '#6b7280' }}>{r.email}</p>
      </div>
    )},
    { key: 'department', header: 'Department', render: r => r.department?.name || '—' },
    { key: 'academicYear', header: 'Year', render: r => r.academicYear },
    { key: 'status', header: 'Status', render: r => (
      <span style={{ background: statusColors[r.status] + '20', color: statusColors[r.status], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.status}</span>
    )},
    { key: 'createdAt', header: 'Joined', render: r => formatDate(r.createdAt) },
    { key: 'actions', header: '', render: r => (
      <TableActions
        onView={() => navigate(`/admin/students/${r._id}`)}
        onEdit={() => navigate(`/admin/students/${r._id}/edit`)}
        onDelete={() => setArchiveId(r._id)}
        extraActions={[
          { label: 'Delete Permanently', icon: require('lucide-react').Trash2, onClick: () => setDeleteId(r._id), danger: true },
        ]}
      />
    )},
  ];

  return (
    <AdminLayout>
      <PageHeader title="Students" subtitle={`${meta.total} students registered`}
        actions={<Button icon={UserPlus} onClick={() => navigate('/admin/students/new')}>Add Student</Button>} />

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        {/* Filters */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search students..."
              style={{ width: '100%', paddingLeft: 32, paddingRight: 12, height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, outline: 'none' }} />
          </div>
          <select value={filters.department} onChange={e => { setFilters(f => ({ ...f, department: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px', color: '#374151' }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select value={filters.status} onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px', color: '#374151' }}>
            <option value="">All Statuses</option>
            {STUDENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.academicYear} onChange={e => { setFilters(f => ({ ...f, academicYear: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px', color: '#374151' }}>
            <option value="">All Years</option>
            {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <DataTable columns={columns} data={students} loading={loading} emptyMessage="No students found. Add your first student." />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Archive confirmation */}
      <ConfirmDialog isOpen={!!archiveId} onClose={() => setArchiveId(null)} onConfirm={handleArchive}
        title="Archive Student" message="Are you sure you want to archive this student? Their record will be preserved but marked as inactive."
        confirmText="Archive" danger loading={archiving} />

      {/* Permanent delete confirmation */}
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDeletePermanently}
        title="Permanently Delete Student"
        message={`This will permanently delete ${deleteTarget ? `${deleteTarget.firstName} ${deleteTarget.lastName} (${deleteTarget.registrationNumber})` : 'this student'} and all associated records including their login account and enrollment history. This action cannot be undone.`}
        confirmText="Delete Permanently" danger loading={deleting} />
    </AdminLayout>
  );
}
