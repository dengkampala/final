import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { enrollmentService } from '../../../services/enrollmentService';
import { studentService } from '../../../services/studentService';
import { courseService } from '../../../services/courseService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/common/Button';
import { SEMESTERS } from '../../../utils/constants';
import toast from 'react-hot-toast';

export default function EnrollmentForm() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ student: '', course: '', academicYear: '2024/2025', semester: 'First', notes: '' });

  useEffect(() => {
    Promise.all([
      studentService.getAll({ limit: 200, status: 'Active' }),
      courseService.getAll({ limit: 200, isActive: true }),
    ]).then(([{ data: sd }, { data: cd }]) => {
      setStudents(sd.data);
      setCourses(cd.data);
    });
  }, []);

  const validate = () => {
    const e = {};
    if (!form.student) e.student = 'Student is required';
    if (!form.course) e.course = 'Course is required';
    if (!form.academicYear.trim()) e.academicYear = 'Academic year is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await enrollmentService.create(form);
      toast.success('Enrollment created successfully');
      navigate('/admin/enrollments');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create enrollment'); }
    finally { setSaving(false); }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  const selStyle = (key) => ({ height: 38, border: `1px solid ${errors[key] ? '#ef4444' : '#d1d5db'}`, borderRadius: 6, padding: '0 10px', fontSize: 14, color: '#111827', width: '100%' });

  return (
    <AdminLayout>
      <PageHeader title="Create Enrollment" subtitle="Enroll a student in a course" />
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, maxWidth: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Student <span style={{ color: '#ef4444' }}>*</span></label>
            <select value={form.student} onChange={set('student')} style={selStyle('student')}>
              <option value="">Select a student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.registrationNumber})</option>)}
            </select>
            {errors.student && <p style={{ fontSize: 12, color: '#ef4444' }}>{errors.student}</p>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Course <span style={{ color: '#ef4444' }}>*</span></label>
            <select value={form.course} onChange={set('course')} style={selStyle('course')}>
              <option value="">Select a course</option>
              {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code}) — {c.semester} {c.academicYear}</option>)}
            </select>
            {errors.course && <p style={{ fontSize: 12, color: '#ef4444' }}>{errors.course}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Academic Year</label>
              <input value={form.academicYear} onChange={set('academicYear')} placeholder="e.g. 2024/2025" style={{ ...selStyle('academicYear'), padding: '0 12px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Semester</label>
              <select value={form.semester} onChange={set('semester')} style={selStyle('semester')}>
                {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Notes (optional)</label>
            <textarea value={form.notes} onChange={set('notes')} rows={2}
              style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/admin/enrollments')}>Cancel</Button>
            <Button type="submit" loading={saving}>Create Enrollment</Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
