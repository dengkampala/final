import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/reportService';
import StudentLayout from '../../layouts/StudentLayout';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { timeAgo } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const typeColors = { enrollment: '#10b981', academic: '#3b82f6', system: '#6b7280', announcement: '#8b5cf6', account: '#f59e0b' };

export default function MyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  const load = () => {
    setLoading(true);
    notificationService.getAll({ limit: 50 })
      .then(({ data }) => setNotifications(data.data))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleMarkRead = async (id) => {
    await notificationService.markRead(id);
    setNotifications(n => n.map(x => x._id === id ? { ...x, isRead: true } : x));
  };

  const handleMarkAll = async () => {
    setMarking(true);
    try { await notificationService.markAllRead(); toast.success('All marked as read'); load(); }
    catch { toast.error('Failed'); }
    finally { setMarking(false); }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <StudentLayout>
      <PageHeader title="Notifications" subtitle={`${unread} unread`}
        actions={unread > 0 && <Button icon={CheckCheck} variant="outline" size="sm" onClick={handleMarkAll} loading={marking}>Mark all read</Button>} />

      {loading ? <Loader /> : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" message="You'll receive notifications about your enrollments, announcements and account updates here." />
      ) : (
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
          {notifications.map(n => (
            <div key={n._id}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
              style={{ cursor: !n.isRead ? 'pointer' : 'default', display: 'flex', gap: 14, padding: '16px 20px', borderBottom: '1px solid #f9fafb', background: n.isRead ? '#fff' : '#f0f7ff' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: (typeColors[n.type] || '#6b7280') + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <Bell size={17} color={typeColors[n.type] || '#6b7280'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <p style={{ fontWeight: n.isRead ? 500 : 700, fontSize: 14, color: '#111827' }}>{n.title}</p>
                  {!n.isRead && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', flexShrink: 0, marginTop: 5 }} />}
                </div>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 3, lineHeight: 1.5 }}>{n.message}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>{timeAgo(n.createdAt)}</span>
                  <span style={{ fontSize: 11, background: (typeColors[n.type] || '#6b7280') + '20', color: typeColors[n.type] || '#6b7280', padding: '1px 8px', borderRadius: 10, fontWeight: 500 }}>{n.type}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
}
