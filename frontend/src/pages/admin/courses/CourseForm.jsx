import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { courseService } from '../../../services/courseService';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import { SEMESTERS } from '../../../utils/constants';
import toast from 'react-hot-toast';

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    code: '', name: '', department: '', creditUnits: 3, academicYear: '2024/2025',
    semester: 'First', description: '', lecturer: '', maxEnrollment: 100, isActive: true,
  });

  useEffect(() => {
    departmentService.getAll({ limit: 100, isActive: true }).then(({ data }) => setDepartments(data.data || []));
    if (isEdit) {
      courseService.getById(id).then(({ data }) => {
        const c = data.data.course;
        setForm({ code: c.code, name: c.name, department: c.department?._id || '', creditUnits: c.creditUnits, academicYear: c.academicYear, semester: c.semester, description: c.description || '', lecturer: c.lecturer || '', maxEnrollment: c.maxEnrollment, isActive: c.isActive });
      });
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.code.trim()) e.code = 'Course code is required';
    if (!form.name.trim()) e.name = 'Course name is required';
    if (!form.department) e.department = 'Department is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit) { await courseService.update(id, form); toast.success('Course updated'); }
      else { await courseService.create(form); toast.success('Course created'); }
      navigate('/admin/courses');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save course'); }
    finally { setSaving(false); }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  const sel = (label, key, options) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{label} {!isEdit && <span style={{ color: '#ef4444' }}>*</span>}</label>
      <select value={form[key]} onChange={set(key)} style={{ height: 38, border: `1px solid ${errors[key] ? '#ef4444' : '#d1d5db'}`, borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827' }}>
        {options}
      </select>
      {errors[key] && <p style={{ fontSize: 12, color: '#ef4444' }}>{errors[key]}</p>}
    </div>
  );

  return (
    <AdminLayout>
      <PageHeader title={isEdit ? 'Edit Course' : 'Add Course'} subtitle={isEdit ? 'Update course details' : 'Add a new course'} />
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, maxWidth: 700, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Input label="Course Code" required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} error={errors.code} placeholder="e.g. CS101" />
            <Input label="Course Name" required value={form.name} onChange={set('name')} error={errors.name} />
          </div>
          {sel('Department', 'department', [<option key="" value="">Select department</option>, ...departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)])}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <Input label="Credit Units" type="number" min={1} max={6} value={form.creditUnits} onChange={e => setForm(f => ({ ...f, creditUnits: parseInt(e.target.value) }))} />
            <Input label="Academic Year" value={form.academicYear} onChange={set('academicYear')} placeholder="e.g. 2024/2025" />
            {sel('Semester', 'semester', SEMESTERS.map(s => <option key={s} value={s}>{s}</option>))}
          </div>
          <Input label="Lecturer" value={form.lecturer} onChange={set('lecturer')} placeholder="e.g. Dr. John Smith" />
          <Input label="Max Enrollment" type="number" min={1} value={form.maxEnrollment} onChange={e => setForm(f => ({ ...f, maxEnrollment: parseInt(e.target.value) }))} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Description</label>
            <textarea value={form.description} onChange={set('description')} rows={3} style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          {isEdit && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: '#1e3a5f' }} />
              <span style={{ fontSize: 14 }}>Course is active</span>
            </label>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/admin/courses')}>Cancel</Button>
            <Button type="submit" loading={saving}>{isEdit ? 'Save Changes' : 'Create Course'}</Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
