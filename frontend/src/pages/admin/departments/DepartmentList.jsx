import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import TableActions from '../../../components/tables/TableActions';
import Button from '../../../components/common/Button';
import Pagination from '../../../components/common/Pagination';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { useDebounce } from '../../../hooks/useDebounce';
import toast from 'react-hot-toast';

export default function DepartmentList() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);

  const load = () => {
    setLoading(true);
    departmentService.getAll({ page, limit: 10, search: debouncedSearch })
      .then(({ data }) => { setDepartments(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Failed to load departments'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [page, debouncedSearch]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { data } = await departmentService.delete(deleteId);
      toast.success(data.message);
      setDeleteId(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setDeleting(false); }
  };

  const columns = [
    { key: 'code', header: 'Code', render: r => <span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{r.code}</span> },
    { key: 'name', header: 'Department Name', render: r => <span style={{ fontWeight: 600, color: '#111827' }}>{r.name}</span> },
    { key: 'head', header: 'Department Head', render: r => r.head || '—' },
    { key: 'isActive', header: 'Status', render: r => (
      <span style={{ background: r.isActive ? '#d1fae5' : '#f3f4f6', color: r.isActive ? '#065f46' : '#6b7280', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
        {r.isActive ? 'Active' : 'Inactive'}
      </span>
    )},
    { key: 'actions', header: '', render: r => (
      <TableActions onEdit={() => navigate(`/admin/departments/${r._id}/edit`)} onDelete={() => setDeleteId(r._id)} />
    )},
  ];

  return (
    <AdminLayout>
      <PageHeader title="Departments" subtitle={`${meta.total} departments`}
        actions={<Button icon={Plus} onClick={() => navigate('/admin/departments/new')}>Add Department</Button>} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ position: 'relative', maxWidth: 320 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search departments..."
              style={{ width: '100%', paddingLeft: 32, height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, outline: 'none' }} />
          </div>
        </div>
        <DataTable columns={columns} data={departments} loading={loading} emptyMessage="No departments yet." />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Department" message="Delete or deactivate this department? If it has linked students or courses, it will be deactivated instead."
        confirmText="Confirm" danger loading={deleting} />
    </AdminLayout>
  );
}
