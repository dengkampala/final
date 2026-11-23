import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { studentService } from '../../../services/studentService';
import { departmentService } from '../../../services/departmentService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import { ACADEMIC_YEARS, STUDENT_STATUSES, GENDERS } from '../../../utils/constants';
import toast from 'react-hot-toast';

export default function StudentForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', registrationNumber: '', phoneNumber: '',
    gender: '', dateOfBirth: '', department: '', programme: '', academicYear: 'Year 1',
    admissionDate: new Date().toISOString().split('T')[0], status: 'Active', address: '',
    createAccount: false, password: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    departmentService.getAll({ limit: 100, isActive: true }).then(({ data }) => setDepartments(data.data || []));
    if (isEdit) {
      setLoading(true);
      studentService.getById(id).then(({ data }) => {
        const s = data.data.student;
        setForm(f => ({
          ...f,
          firstName: s.firstName || '', lastName: s.lastName || '', email: s.email || '',
          registrationNumber: s.registrationNumber || '', phoneNumber: s.phoneNumber || '',
          gender: s.gender || '', dateOfBirth: s.dateOfBirth?.split('T')[0] || '',
          department: s.department?._id || '', programme: s.programme || '',
          academicYear: s.academicYear || 'Year 1', status: s.status || 'Active',
          admissionDate: s.admissionDate?.split('T')[0] || '', address: s.address || '',
        }));
      }).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!form.registrationNumber.trim()) e.registrationNumber = 'Registration number is required';
    if (!form.department) e.department = 'Department is required';
    if (!form.programme.trim()) e.programme = 'Programme is required';
    if (form.createAccount && !form.password) e.password = 'Password is required when creating account';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit) {
        await studentService.update(id, form);
        toast.success('Student updated successfully');
      } else {
        await studentService.create(form);
        toast.success('Student created successfully');
      }
      navigate('/admin/students');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save student');
    } finally { setSaving(false); }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const fieldStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 };

  return (
    <AdminLayout>
      <PageHeader title={isEdit ? 'Edit Student' : 'Add Student'} subtitle={isEdit ? 'Update student information' : 'Register a new student'} />
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', maxWidth: 800 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={fieldStyle}>
            <Input label="First Name" required value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
            <Input label="Last Name" required value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
          </div>
          <div style={fieldStyle}>
            <Input label="Email Address" type="email" required value={form.email} onChange={set('email')} error={errors.email} />
            <Input label="Registration Number" required value={form.registrationNumber} onChange={set('registrationNumber')} error={errors.registrationNumber} placeholder="e.g. CS/2024/001" />
          </div>
          <div style={fieldStyle}>
            <Input label="Phone Number" value={form.phoneNumber} onChange={set('phoneNumber')} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Gender</label>
              <select value={form.gender} onChange={set('gender')} style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827' }}>
                <option value="">Select gender</option>
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div style={fieldStyle}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Department <span style={{ color: '#ef4444' }}>*</span></label>
              <select value={form.department} onChange={set('department')} style={{ height: 38, border: `1px solid ${errors.department ? '#ef4444' : '#d1d5db'}`, borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827' }}>
                <option value="">Select department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
              {errors.department && <p style={{ fontSize: 12, color: '#ef4444' }}>{errors.department}</p>}
            </div>
            <Input label="Programme" required value={form.programme} onChange={set('programme')} error={errors.programme} placeholder="e.g. BSc Computer Science" />
          </div>
          <div style={fieldStyle}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Academic Year <span style={{ color: '#ef4444' }}>*</span></label>
              <select value={form.academicYear} onChange={set('academicYear')} style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827' }}>
                {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Status</label>
              <select value={form.status} onChange={set('status')} style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827' }}>
                {STUDENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={fieldStyle}>
            <Input label="Admission Date" type="date" value={form.admissionDate} onChange={set('admissionDate')} />
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
          </div>
          <Input label="Address" value={form.address} onChange={set('address')} />

          {!isEdit && (
            <div style={{ background: '#f0f4f8', borderRadius: 8, padding: 16, border: '1px solid #e2e8f0' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 8 }}>
                <input type="checkbox" checked={form.createAccount} onChange={e => setForm(f => ({ ...f, createAccount: e.target.checked }))} style={{ accentColor: '#1e3a5f' }} />
                <span style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>Also create a student login account</span>
              </label>
              {form.createAccount && (
                <Input label="Initial Password" type="password" value={form.password} onChange={set('password')} error={errors.password}
                  helper="Min 8 chars, uppercase, lowercase, number" required={form.createAccount} />
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/admin/students')}>Cancel</Button>
            <Button type="submit" loading={saving}>{isEdit ? 'Save Changes' : 'Create Student'}</Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
