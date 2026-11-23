import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { authService } from '../../services/authService';
import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devLink, setDevLink] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required.'); return; }
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.forgotPassword(email);
      setSubmitted(true);
      if (data.data?._devResetLink) setDevLink(data.data._devResetLink);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <AuthLayout>
      <div style={{ textAlign: 'center' }}>
        <CheckCircle size={48} color="#10b981" style={{ marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Check your email</h2>
        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
          If an account exists for <strong>{email}</strong>, a password reset link has been sent.
        </p>
        {devLink && (
          <div style={{ marginTop: 20, padding: 14, background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 8, textAlign: 'left' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#92400e', marginBottom: 6 }}>⚠ Dev mode — email not configured</p>
            <a href={devLink} style={{ fontSize: 12, color: '#1e3a5f', wordBreak: 'break-all' }}>{devLink}</a>
          </div>
        )}
        <Link to="/login" style={{ display: 'inline-block', marginTop: 20, fontSize: 14, color: '#1e3a5f', fontWeight: 500 }}>Back to login</Link>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout>
      <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', marginBottom: 20 }}>
        <ArrowLeft size={14} /> Back to login
      </Link>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 4 }}>Reset your password</h2>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 28 }}>Enter your email and we'll send a reset link.</p>
      {error && <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 16 }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Input label="Email address" type="email" icon={Mail} required placeholder="you@university.edu" value={email} onChange={e => setEmail(e.target.value)} />
        <Button type="submit" fullWidth loading={loading}>Send reset link</Button>
      </form>
    </AuthLayout>
  );
}
