import { ShieldX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export default function Unauthorized() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const home = user?.role === 'admin' ? '/admin/dashboard' : user?.role === 'student' ? '/student/dashboard' : '/login';
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', gap: 16, padding: 24 }}>
      <ShieldX size={64} color="#ef4444" />
      <h1 style={{ fontSize: 28, fontWeight: 700, color: '#111827' }}>Access Denied</h1>
      <p style={{ color: '#6b7280', textAlign: 'center', maxWidth: 400 }}>You don't have permission to access this page. This area is restricted to authorized roles only.</p>
      <Button onClick={() => navigate(home)}>Go to Dashboard</Button>
    </div>
  );
}
