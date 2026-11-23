import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import toast from 'react-hot-toast';

export default function DepartmentForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', code: '', description: '', head: '', isActive: true });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      departmentService.getById(id).then(({ data }) => {
        const d = data.data.department;
        setForm({ name: d.name, code: d.code, description: d.description || '', head: d.head || '', isActive: d.isActive });
      });
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Department name is required';
    if (!form.code.trim()) e.code = 'Department code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit) { await departmentService.update(id, form); toast.success('Department updated'); }
      else { await departmentService.create(form); toast.success('Department created'); }
      navigate('/admin/departments');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save department'); }
    finally { setSaving(false); }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <AdminLayout>
      <PageHeader title={isEdit ? 'Edit Department' : 'Add Department'} subtitle={isEdit ? 'Update department details' : 'Create a new department'} />
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, maxWidth: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input label="Department Name" required value={form.name} onChange={set('name')} error={errors.name} placeholder="e.g. Computer Science" />
          <Input label="Department Code" required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} error={errors.code} placeholder="e.g. CS" helper="Will be stored in uppercase" />
          <Input label="Department Head" value={form.head} onChange={set('head')} placeholder="e.g. Prof. John Smith" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Description</label>
            <textarea value={form.description} onChange={set('description')} rows={3} placeholder="Brief description of the department..."
              style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          {isEdit && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: '#1e3a5f' }} />
              <span style={{ fontSize: 14, color: '#374151' }}>Department is active</span>
            </label>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/admin/departments')}>Cancel</Button>
            <Button type="submit" loading={saving}>{isEdit ? 'Save Changes' : 'Create Department'}</Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
