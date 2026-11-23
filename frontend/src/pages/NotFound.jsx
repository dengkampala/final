import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', gap: 12, padding: 24 }}>
      <FileQuestion size={64} color="#d1d5db" />
      <h1 style={{ fontSize: 48, fontWeight: 800, color: '#1e3a5f' }}>404</h1>
      <h2 style={{ fontSize: 20, fontWeight: 600, color: '#374151' }}>Page not found</h2>
      <p style={{ color: '#6b7280', textAlign: 'center' }}>The page you're looking for doesn't exist.</p>
      <Button onClick={() => navigate(-1)} variant="outline">Go Back</Button>
    </div>
  );
}
