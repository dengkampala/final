import { useState, useEffect } from 'react';
import { auditLogService } from '../../../services/reportService';
import AdminLayout from '../../../layouts/AdminLayout';
import PageHeader from '../../../components/layout/PageHeader';
import DataTable from '../../../components/tables/DataTable';
import Pagination from '../../../components/common/Pagination';
import { formatDateTime } from '../../../utils/formatDate';

const actionColors = { CREATE: '#10b981', UPDATE: '#3b82f6', DELETE: '#ef4444', LOGIN: '#8b5cf6', LOGOUT: '#6b7280', ARCHIVE: '#f59e0b', DEACTIVATE: '#f59e0b', PASSWORD_RESET: '#06b6d4' };

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ entity: '', action: '' });

  useEffect(() => {
    setLoading(true);
    auditLogService.getAll({ page, limit: 20, ...filters })
      .then(({ data }) => { setLogs(data.data); setMeta(data.meta); })
      .finally(() => setLoading(false));
  }, [page, filters]);

  const entities = ['User', 'Student', 'Department', 'Course', 'Enrollment', 'Auth'];

  const columns = [
    { key: 'action', header: 'Action', render: r => <span style={{ background: (actionColors[r.action] || '#6b7280') + '20', color: actionColors[r.action] || '#6b7280', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{r.action}</span> },
    { key: 'entity', header: 'Entity', render: r => r.entity },
    { key: 'description', header: 'Description', render: r => <span style={{ fontSize: 13, color: '#374151' }}>{r.description}</span> },
    { key: 'performedBy', header: 'By', render: r => (
      <div>
        <p style={{ fontSize: 13, fontWeight: 500 }}>{r.performedByName}</p>
        <p style={{ fontSize: 12, color: '#9ca3af' }}>{r.performedByEmail}</p>
      </div>
    )},
    { key: 'createdAt', header: 'Timestamp', render: r => <span style={{ fontSize: 12, color: '#6b7280' }}>{formatDateTime(r.createdAt)}</span> },
    { key: 'status', header: 'Status', render: r => <span style={{ background: r.status === 'success' ? '#d1fae5' : '#fee2e2', color: r.status === 'success' ? '#065f46' : '#dc2626', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{r.status}</span> },
  ];

  return (
    <AdminLayout>
      <PageHeader title="Audit Logs" subtitle={`${meta.total} logged events`} />
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12 }}>
          <select value={filters.entity} onChange={e => { setFilters(f => ({ ...f, entity: e.target.value })); setPage(1); }}
            style={{ height: 36, border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, padding: '0 10px' }}>
            <option value="">All Entities</option>
            {entities.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={logs} loading={loading} emptyMessage="No audit logs yet." />
        <div style={{ padding: '0 16px', borderTop: '1px solid #f3f4f6' }}>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
    </AdminLayout>
  );
}
