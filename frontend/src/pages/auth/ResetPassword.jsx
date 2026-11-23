import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle } from 'lucide-react';
import { authService } from '../../services/authService';
import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const email = params.get('email');
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!token || !email) return (
    <AuthLayout>
      <p style={{ color: '#dc2626' }}>Invalid reset link. Please request a new one.</p>
      <a href="/forgot-password" style={{ display: 'block', marginTop: 16, color: '#1e3a5f' }}>Request new link</a>
    </AuthLayout>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setError(''); setLoading(true);
    try {
      await authService.resetPassword({ token, email, password: form.password, confirmPassword: form.confirmPassword });
      setDone(true);
      toast.success('Password reset successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally { setLoading(false); }
  };

  if (done) return (
    <AuthLayout>
      <div style={{ textAlign: 'center' }}>
        <CheckCircle size={48} color="#10b981" style={{ marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Password updated!</h2>
        <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>You can now sign in with your new password.</p>
        <Button onClick={() => navigate('/login')} fullWidth>Go to login</Button>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 4 }}>Set new password</h2>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 28 }}>Choose a strong password for your account.</p>
      {error && <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 16 }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Input label="New password" type="password" icon={Lock} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} helper="Min. 8 characters, uppercase, lowercase, number" />
        <Input label="Confirm password" type="password" icon={Lock} required value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} />
        <Button type="submit" fullWidth loading={loading}>Reset password</Button>
      </form>
    </AuthLayout>
  );
}
