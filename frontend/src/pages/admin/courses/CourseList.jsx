import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { courseService } from '../../../services/courseService';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import TableActions from '../../../components/tables/TableActions';
import Button from '../../../components/common/Button';
import Pagination from '../../../components/common/Pagination';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { SEMESTERS } from '../../../utils/constants';
import { useDebounce } from '../../../hooks/useDebounce';
import toast from 'react-hot-toast';

export default function CourseList() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', semester: '' });
  const [departments, setDepartments] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);

  useEffect(() => { departmentService.getAll({ limit: 100 }).then(({ data }) => setDepartments(data.data || [])); }, []);

  const load = () => {
    setLoading(true);
    courseService.getAll({ page, limit: 10, search: debouncedSearch, ...filters })
      .then(({ data }) => { setCourses(data.data); setMeta(data.meta); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [page, debouncedSearch, filters]);

  const handleDelete = async () => {
    setDeleting(true);
    try { const { data } = await courseService.delete(deleteId); toast.success(data.message); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setDeleting(false); }
  };

  const columns = [
    { key: 'code', header: 'Code', render: r => <span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{r.code}</span> },
    { key: 'name', header: 'Course Name', render: r => <span style={{ fontWeight: 600, color: '#111827' }}>{r.name}</span> },
    { key: 'department', header: 'Department', render: r => r.department?.name || '—' },
    { key: 'creditUnits', header: 'Credits', render: r => <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{r.creditUnits}</span> },
    { key: 'semester', header: 'Semester', render: r => `${r.semester} · ${r.academicYear}` },
    { key: 'lecturer', header: 'Lecturer', render: r => r.lecturer || '—' },
    { key: 'isActive', header: 'Status', render: r => <span style={{ background: r.isActive ? '#d1fae5' : '#f3f4f6', color: r.isActive ? '#065f46' : '#6b7280', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.isActive ? 'Active' : 'Inactive'}</span> },
    { key: 'actions', header: '', render: r => <TableActions onEdit={() => navigate(`/admin/courses/${r._id}/edit`)} onDelete={() => setDeleteId(r._id)} /> },
  ];

  return (
    <AdminLayout>
      <PageHeader title="Courses" subtitle={`${meta.total} courses`}
        actions={<Button icon={Plus} onClick={() => navigate('/admin/courses/new')}>Add Course</Button>} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search courses..."
              style={{ width: '100%', paddingLeft: 32, height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, outline: 'none' }} />
          </div>
          <select value={filters.department} onChange={e => { setFilters(f => ({ ...f, department: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select value={filters.semester} onChange={e => { setFilters(f => ({ ...f, semester: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Semesters</option>
            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={courses} loading={loading} emptyMessage="No courses yet." />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Course" message="Delete or deactivate this course? Courses with enrollments will be deactivated instead."
        confirmText="Confirm" danger loading={deleting} />
    </AdminLayout>
  );
}
