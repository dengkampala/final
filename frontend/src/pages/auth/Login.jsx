import { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function Login() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Wait for auth to initialise before deciding to redirect
  if (authLoading) return <Loader fullPage text="Loading..." />;

  // Already logged in — redirect to the right dashboard
  if (user) {
    const dest = user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={dest} replace />;
  }

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required.'); return; }

    setLoading(true);
    try {
      const loggedUser = await login(form.email, form.password);
      toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}!`);
      const destination = from || (loggedUser.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 4 }}>Welcome back</h2>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 28 }}>Sign in to your CAMPUS360 account</p>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '12px 14px', marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 13, color: '#dc2626' }}>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Input
          label="Email address" type="email" icon={Mail} required
          placeholder="you@university.edu"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          autoComplete="email"
        />
        <Input
          label="Password" type="password" icon={Lock} required
          placeholder="Enter your password"
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          autoComplete="current-password"
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <Link to="/forgot-password" style={{ fontSize: 13, color: '#1e3a5f', fontWeight: 500 }}>Forgot password?</Link>
        </div>

        <Button type="submit" fullWidth loading={loading} size="lg">Sign in</Button>
      </form>

      <div style={{ marginTop: 20, padding: '14px 16px', background: '#f0f4f8', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <p style={{ fontSize: 12, color: '#475569', fontWeight: 600, marginBottom: 6 }}>Demo credentials</p>
        <p style={{ fontSize: 12, color: '#64748b' }}>Admin: admin@campus360.edu / Admin@123456</p>
        <p style={{ fontSize: 12, color: '#64748b' }}>Student: alice@student.campus360.edu / Student@123</p>
      </div>

      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#6b7280' }}>
        New student?{' '}
        <Link to="/register" style={{ color: '#1e3a5f', fontWeight: 600 }}>Register here</Link>
      </p>
    </AuthLayout>
  );
}
