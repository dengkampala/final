import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { formatDate } from '../../utils/formatDate';
import { GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyProfile() {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ phoneNumber: '', address: '' });

  const studentId = user?.studentProfile?._id || user?.studentProfile;

  useEffect(() => {
    if (studentId) {
      studentService.getById(studentId).then(({ data }) => {
        const s = data.data.student;
        setStudent(s);
        setForm({ phoneNumber: s.phoneNumber || '', address: s.address || '' });
      });
    }
  }, [studentId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await studentService.update(studentId, form);
      setStudent(data.data.student);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update profile'); }
    finally { setSaving(false); }
  };

  const Detail = ({ label, value }) => (
    <div>
      <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>{value || '—'}</p>
    </div>
  );

  return (
    <StudentLayout>
      <PageHeader title="My Profile" subtitle="Your personal and academic information" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 700 }}>
        {/* Profile header */}
        <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5490 100%)', borderRadius: 12, padding: 24, color: '#fff', display: 'flex', gap: 20, alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <GraduationCap size={32} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: 22, fontWeight: 700 }}>{student?.firstName} {student?.lastName}</p>
            <p style={{ opacity: 0.8, marginTop: 2 }}>{student?.registrationNumber}</p>
            <p style={{ opacity: 0.7, fontSize: 13, marginTop: 4 }}>{student?.programme} · {student?.department?.name}</p>
          </div>
        </div>

        {/* Academic info (read-only) */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 18, color: '#111827' }}>Academic Information</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <Detail label="Registration Number" value={student?.registrationNumber} />
            <Detail label="Email" value={student?.email} />
            <Detail label="Department" value={student?.department?.name} />
            <Detail label="Programme" value={student?.programme} />
            <Detail label="Academic Year" value={student?.academicYear} />
            <Detail label="Admission Date" value={formatDate(student?.admissionDate)} />
            <Detail label="Status" value={student?.status} />
            <Detail label="Gender" value={student?.gender} />
          </div>
          <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 16, fontStyle: 'italic' }}>
            ℹ Academic fields can only be changed by an administrator.
          </p>
        </div>

        {/* Editable info */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <p style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>Contact Information</p>
            {!editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
          </div>
          {editing ? (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Input label="Phone Number" value={form.phoneNumber} onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} />
              <Input label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <Button variant="secondary" type="button" onClick={() => setEditing(false)}>Cancel</Button>
                <Button type="submit" loading={saving}>Save Changes</Button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <Detail label="Phone Number" value={student?.phoneNumber} />
              <Detail label="Address" value={student?.address} />
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
