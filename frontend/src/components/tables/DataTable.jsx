import EmptyState from '../common/EmptyState';
import Loader from '../common/Loader';

export default function DataTable({ columns, data, loading, emptyMessage = 'No records found', keyField = '_id' }) {
  if (loading) return <Loader />;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            {columns.map(col => (
              <th key={col.key} style={{ padding: '11px 16px', textAlign: 'left', fontWeight: 600, color: '#374151', fontSize: 13, whiteSpace: 'nowrap' }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length}><EmptyState message={emptyMessage} /></td></tr>
          ) : (
            data.map(row => (
              <tr key={row[keyField]} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '12px 16px', color: '#374151', ...col.style }}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
