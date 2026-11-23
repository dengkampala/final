import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { authService } from '../../../services/authService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import { User, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwError('Passwords do not match.'); return; }
    if (pwForm.newPassword.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword, confirmPassword: pwForm.confirmPassword });
      toast.success('Password updated successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { setPwError(err.response?.data?.message || 'Failed to update password'); }
    finally { setSaving(false); }
  };

  return (
    <AdminLayout>
      <PageHeader title="Settings & Profile" subtitle="Manage your account settings" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>
        {/* Profile info */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <User size={18} color="#1e3a5f" />
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Profile Information</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[['Name', user?.name], ['Email', user?.email], ['Role', user?.role], ['Account ID', user?._id]].map(([label, val]) => (
              <div key={label}>
                <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 2 }}>{label}</p>
                <p style={{ fontSize: 14, fontWeight: 500, color: '#111827', textTransform: label === 'Role' ? 'capitalize' : 'none' }}>{val || '—'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Change password */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <Lock size={18} color="#1e3a5f" />
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Change Password</h3>
          </div>
          {pwError && <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 14 }}>{pwError}</p>}
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Current Password" type="password" required value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} />
            <Input label="New Password" type="password" required value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} helper="Min 8 chars, uppercase, lowercase, number" />
            <Input label="Confirm New Password" type="password" required value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" loading={saving}>Update Password</Button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
