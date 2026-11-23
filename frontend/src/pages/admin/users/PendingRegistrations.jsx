import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';
import { userService } from '../../../services/reportService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import { formatDate, timeAgo } from '../../../utils/formatDate';
import toast from 'react-hot-toast';
import api from '../../../services/api';

export default function PendingRegistrations() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null); // holds user id
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(null); // id being processed

  const load = () => {
    setLoading(true);
    api.get('/users/pending')
      .then(({ data }) => setPending(data.data.users))
      .catch(() => toast.error('Failed to load pending registrations'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleApprove = async (id, name) => {
    setProcessing(id);
    try {
      await api.post(`/users/${id}/approve`);
      toast.success(`${name} approved — they can now log in`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    } finally { setProcessing(null); }
  };

  const handleReject = async () => {
    setProcessing(rejectModal);
    try {
      await api.post(`/users/${rejectModal}/reject`, { reason: rejectReason });
      toast.success('Registration rejected');
      setRejectModal(null);
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    } finally { setProcessing(null); }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Pending Registrations"
        subtitle={`${pending.length} student registration${pending.length !== 1 ? 's' : ''} awaiting approval`}
      />

      {loading ? <Loader /> : pending.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No pending registrations"
          message="All student registration requests have been reviewed. New requests will appear here."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {pending.map(u => {
            const s = u.studentProfile;
            return (
              <div key={u._id} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #fef3c7' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  {/* Avatar */}
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <User size={22} color="#f59e0b" />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                      <p style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{u.name}</p>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                        PENDING
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 10 }}>{u.email}</p>

                    {s && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '6px 20px' }}>
                        {[
                          ['Reg. Number', s.registrationNumber],
                          ['Department', s.department?.name || '—'],
                          ['Programme', s.programme],
                          ['Academic Year', s.academicYear],
                          ['Phone', s.phoneNumber || '—'],
                          ['Gender', s.gender || '—'],
                          ['Date of Birth', s.dateOfBirth ? formatDate(s.dateOfBirth) : '—'],
                          ['Applied', timeAgo(u.createdAt)],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p style={{ fontSize: 11, color: '#9ca3af' }}>{label}</p>
                            <p style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <Button
                      icon={CheckCircle}
                      size="sm"
                      loading={processing === u._id}
                      onClick={() => handleApprove(u._id, u.name)}
                      style={{ background: '#10b981', borderColor: '#10b981' }}
                    >
                      Approve
                    </Button>
                    <Button
                      icon={XCircle}
                      variant="danger"
                      size="sm"
                      disabled={processing === u._id}
                      onClick={() => { setRejectModal(u._id); setRejectReason(''); }}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject reason modal */}
      <Modal
        isOpen={!!rejectModal}
        onClose={() => setRejectModal(null)}
        title="Reject Registration"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleReject} loading={processing === rejectModal}>Reject</Button>
          </>
        }
      >
        <p style={{ fontSize: 14, color: '#374151', marginBottom: 14 }}>
          Optionally provide a reason. The student will see this in their notification.
        </p>
        <textarea
          value={rejectReason}
          onChange={e => setRejectReason(e.target.value)}
          placeholder="e.g. Incomplete information, duplicate registration..."
          rows={3}
          style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
      </Modal>
    </AdminLayout>
  );
}
