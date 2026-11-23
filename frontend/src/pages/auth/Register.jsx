import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import publicApi from '../../services/publicApi';
import { ACADEMIC_YEARS, GENDERS } from '../../utils/constants';

// NOTE: This page is intentionally NOT wrapped in any auth guard.
// It must remain accessible to unauthenticated users.

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [departments, setDepartments] = useState([]);
  const [deptLoading, setDeptLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    phoneNumber: '', gender: '',
    registrationNumber: '', department: '', programme: '', academicYear: 'Year 1',
    dateOfBirth: '', address: '',
  });

  useEffect(() => {
    publicApi.get('/departments', { params: { limit: 100, isActive: true } })
      .then(({ data }) => setDepartments(data.data || []))
      .catch(() => setDepartments([]))
      .finally(() => setDeptLoading(false));
  }, []);

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setErrors(er => ({ ...er, [key]: '' }));
    setServerError('');
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email is required';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Minimum 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Must include an uppercase letter';
    else if (!/[0-9]/.test(form.password)) e.password = 'Must include a number';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!form.registrationNumber.trim()) e.registrationNumber = 'Registration number is required';
    if (!form.department) e.department = 'Department is required';
    if (!form.programme.trim()) e.programme = 'Programme is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep1()) setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setServerError('');
    setLoading(true);
    try {
      await publicApi.post('/auth/register', {
        firstName: form.firstName, lastName: form.lastName,
        email: form.email, password: form.password,
        registrationNumber: form.registrationNumber,
        department: form.department, programme: form.programme,
        academicYear: form.academicYear, phoneNumber: form.phoneNumber,
        gender: form.gender, dateOfBirth: form.dateOfBirth || undefined,
        address: form.address,
      });
      setSubmitted(true);
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      // If validation errors array exists, show first one
      if (err.response?.data?.errors?.length) {
        setServerError(err.response.data.errors.map(e => e.message).join('. '));
      } else {
        setServerError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (submitted) return (
    <AuthLayout>
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <CheckCircle size={32} color="#10b981" />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Registration Submitted!</h2>
        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 20 }}>
          Your registration has been submitted. An administrator will review your application and activate your account.
        </p>
        <div style={{ background: '#f0f4f8', borderRadius: 8, padding: 14, marginBottom: 20, textAlign: 'left' }}>
          <p style={{ fontSize: 13, color: '#374151', fontWeight: 600, marginBottom: 6 }}>What happens next?</p>
          <ul style={{ fontSize: 13, color: '#6b7280', paddingLeft: 18, lineHeight: 1.9 }}>
            <li>Administrator reviews your registration</li>
            <li>You receive an approval notification</li>
            <li>Log in with your submitted credentials</li>
          </ul>
        </div>
        <Button onClick={() => navigate('/login')} fullWidth>Go to Login</Button>
      </div>
    </AuthLayout>
  );

  const inputStyle = (key) => ({
    height: 38,
    border: `1px solid ${errors[key] ? '#ef4444' : '#d1d5db'}`,
    borderRadius: 6, padding: '0 10px', fontSize: 14,
    color: '#111827', width: '100%', outline: 'none',
    boxSizing: 'border-box',
  });

  return (
    <AuthLayout>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>Create Student Account</h2>
      </div>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        Step {step} of 2 — {step === 1 ? 'Personal Information' : 'Academic Information'}
      </p>

      {/* Progress bar */}
      <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2, marginBottom: 20 }}>
        <div style={{ height: '100%', width: step === 1 ? '50%' : '100%', background: '#1e3a5f', borderRadius: 2, transition: 'width 0.3s' }} />
      </div>

      {serverError && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 14, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: 13, color: '#dc2626' }}>{serverError}</p>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleNext} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="First Name" required value={form.firstName} onChange={set('firstName')} error={errors.firstName} placeholder="John" />
            <Input label="Last Name" required value={form.lastName} onChange={set('lastName')} error={errors.lastName} placeholder="Doe" />
          </div>
          <Input label="Email Address" type="email" icon={Mail} required value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" />
          <Input label="Password" type="password" icon={Lock} required value={form.password} onChange={set('password')} error={errors.password} helper="Min 8 chars, 1 uppercase, 1 number" autoComplete="new-password" />
          <Input label="Confirm Password" type="password" icon={Lock} required value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Phone (optional)" value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="+1234567890" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Gender (optional)</label>
              <select value={form.gender} onChange={set('gender')} style={inputStyle('gender')}>
                <option value="">Select</option>
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <Button type="submit" fullWidth size="lg">Continue →</Button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Registration Number" required
            value={form.registrationNumber} onChange={set('registrationNumber')}
            error={errors.registrationNumber} placeholder="e.g. CS/2024/001"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
              Department <span style={{ color: '#ef4444' }}>*</span>
            </label>
            {deptLoading ? (
              <p style={{ fontSize: 13, color: '#9ca3af' }}>Loading departments...</p>
            ) : (
              <select value={form.department} onChange={set('department')} style={inputStyle('department')}>
                <option value="">Select department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            )}
            {errors.department && <p style={{ fontSize: 12, color: '#ef4444' }}>{errors.department}</p>}
          </div>
          <Input
            label="Programme" required
            value={form.programme} onChange={set('programme')}
            error={errors.programme} placeholder="e.g. BSc Computer Science"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
              Academic Year <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select value={form.academicYear} onChange={set('academicYear')} style={inputStyle('academicYear')}>
              {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <Input label="Date of Birth (optional)" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
          <Input label="Address (optional)" value={form.address} onChange={set('address')} />
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button type="button" variant="secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>← Back</Button>
            <Button type="submit" loading={loading} style={{ flex: 2 }}>Submit Registration</Button>
          </div>
        </form>
      )}

      <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: '#6b7280' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: '#1e3a5f', fontWeight: 600 }}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}
