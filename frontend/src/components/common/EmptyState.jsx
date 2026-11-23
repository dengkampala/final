import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No data found', message, icon: Icon = Inbox, action }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '48px 24px', color: '#6b7280' }}>
      <Icon size={48} color="#d1d5db" />
      <p style={{ fontSize: 16, fontWeight: 600, color: '#374151' }}>{title}</p>
      {message && <p style={{ fontSize: 14, textAlign: 'center', maxWidth: 400 }}>{message}</p>}
      {action}
    </div>
  );
}
