import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import { userService } from '../../../services/reportService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import TableActions from '../../../components/tables/TableActions';
import Button from '../../../components/common/Button';
import Pagination from '../../../components/common/Pagination';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate, timeAgo } from '../../../utils/formatDate';
import { useDebounce } from '../../../hooks/useDebounce';
import toast from 'react-hot-toast';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [resetModal, setResetModal] = useState(null);
  const [deactivateId, setDeactivateId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newForm, setNewForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const debouncedSearch = useDebounce(search);

  const load = () => {
    setLoading(true);
    userService.getAll({ page, limit: 10, search: debouncedSearch, role: roleFilter })
      .then(({ data }) => { setUsers(data.data); setMeta(data.meta); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [page, debouncedSearch, roleFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await userService.create(newForm); toast.success('User created'); setCreateModal(false); setNewForm({ name: '', email: '', password: '', role: 'student' }); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleToggleActive = async () => {
    const user = users.find(u => u._id === deactivateId);
    try {
      await userService.update(deactivateId, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      setDeactivateId(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const pw = e.target.password.value;
    try { await userService.resetPassword(resetModal, pw); toast.success('Password reset'); setResetModal(null); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns = [
    { key: 'name', header: 'Name', render: r => <span style={{ fontWeight: 600 }}>{r.name}</span> },
    { key: 'email', header: 'Email', render: r => r.email },
    { key: 'role', header: 'Role', render: r => <span style={{ background: r.role === 'admin' ? '#fef3c7' : '#e0e7ff', color: r.role === 'admin' ? '#92400e' : '#3730a3', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{r.role}</span> },
    { key: 'isActive', header: 'Status', render: r => <span style={{ background: r.isActive ? '#d1fae5' : '#fee2e2', color: r.isActive ? '#065f46' : '#dc2626', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{r.isActive ? 'Active' : 'Inactive'}</span> },
    { key: 'lastLoginAt', header: 'Last Login', render: r => r.lastLoginAt ? timeAgo(r.lastLoginAt) : 'Never' },
    { key: 'createdAt', header: 'Created', render: r => formatDate(r.createdAt) },
    { key: 'actions', header: '', render: r => (
      <TableActions
        onDelete={() => setDeactivateId(r._id)}
        extraActions={[{ label: 'Reset Password', icon: () => <span>🔑</span>, onClick: () => setResetModal(r._id) }]}
      />
    )},
  ];

  return (
    <AdminLayout>
      <PageHeader title="User Management" subtitle={`${meta.total} accounts`}
        actions={<Button icon={Plus} onClick={() => setCreateModal(true)}>Create User</Button>} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search users..."
              style={{ width: '100%', paddingLeft: 32, height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, outline: 'none' }} />
          </div>
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="student">Student</option>
          </select>
        </div>
        <DataTable columns={columns} data={users} loading={loading} />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Create User Modal */}
      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Create User Account"
        footer={<><Button variant="secondary" onClick={() => setCreateModal(false)}>Cancel</Button><Button type="submit" form="create-user-form" loading={saving}>Create</Button></>}>
        <form id="create-user-form" onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Full Name" required value={newForm.name} onChange={e => setNewForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Email" type="email" required value={newForm.email} onChange={e => setNewForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="Password" type="password" required value={newForm.password} onChange={e => setNewForm(f => ({ ...f, password: e.target.value }))} helper="Min 8 chars, uppercase, lowercase, number" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Role</label>
            <select value={newForm.role} onChange={e => setNewForm(f => ({ ...f, role: e.target.value }))}
              style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14 }}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal isOpen={!!resetModal} onClose={() => setResetModal(null)} title="Reset User Password"
        footer={<><Button variant="secondary" onClick={() => setResetModal(null)}>Cancel</Button><Button type="submit" form="reset-pw-form">Reset</Button></>}>
        <form id="reset-pw-form" onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 14, color: '#6b7280' }}>Enter a new password for this user.</p>
          <Input name="password" label="New Password" type="password" required helper="Min 8 chars" />
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deactivateId} onClose={() => setDeactivateId(null)} onConfirm={handleToggleActive}
        title="Toggle User Status" message="This will activate or deactivate the user account." confirmText="Confirm" />
    </AdminLayout>
  );
}
