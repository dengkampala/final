import { useState, useEffect } from 'react';
import { Plus, Bell } from 'lucide-react';
import { notificationService, userService } from '../../../services/reportService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Input from '../../../components/common/Input';
import Loader from '../../../components/common/Loader';
import { timeAgo } from '../../../utils/formatDate';
import toast from 'react-hot-toast';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ recipientId: '', title: '', message: '', type: 'announcement' });

  const load = () => {
    setLoading(true);
    notificationService.getAll({ limit: 50 })
      .then(({ data }) => setNotifications(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    userService.getAll({ limit: 200 }).then(({ data }) => setUsers(data.data));
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await notificationService.create(form);
      toast.success('Notification sent');
      setModal(false);
      setForm({ recipientId: '', title: '', message: '', type: 'announcement' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSending(false); }
  };

  const handleMarkRead = async (id) => {
    await notificationService.markRead(id);
    load();
  };

  return (
    <AdminLayout>
      <PageHeader title="Notifications" subtitle="System notifications and announcements"
        actions={<Button icon={Plus} onClick={() => setModal(true)}>Send Notification</Button>} />

      {loading ? <Loader /> : (
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
          {notifications.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#9ca3af' }}>
              <Bell size={40} color="#d1d5db" style={{ marginBottom: 12 }} />
              <p>No notifications yet.</p>
            </div>
          ) : notifications.map(n => (
            <div key={n._id} style={{ padding: '14px 20px', borderBottom: '1px solid #f9fafb', display: 'flex', gap: 14, alignItems: 'flex-start', background: n.isRead ? '#fff' : '#f0f7ff' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e0e7f7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bell size={16} color="#1e3a5f" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{n.title}</p>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{n.message}</p>
                <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{timeAgo(n.createdAt)} · {n.type}</p>
              </div>
              {!n.isRead && (
                <button onClick={() => handleMarkRead(n._id)} style={{ fontSize: 12, color: '#1e3a5f', background: 'none', border: '1px solid #1e3a5f', borderRadius: 6, padding: '3px 10px', cursor: 'pointer' }}>
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Send Notification"
        footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button><Button type="submit" form="notif-form" loading={sending}>Send</Button></>}>
        <form id="notif-form" onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Recipient</label>
            <select value={form.recipientId} onChange={e => setForm(f => ({ ...f, recipientId: e.target.value }))} required
              style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14 }}>
              <option value="">Select user</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
            </select>
          </div>
          <Input label="Title" required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Message</label>
            <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required rows={3}
              style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              style={{ height: 38, border: '1px solid #d1d5db', borderRadius: 6, padding: '0 10px', fontSize: 14 }}>
              {['announcement', 'academic', 'account', 'system'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
