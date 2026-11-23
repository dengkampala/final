import { Eye, Pencil, Trash2, MoreVertical } from 'lucide-react';
import { useState } from 'react';

export default function TableActions({ onView, onEdit, onDelete, extraActions = [] }) {
  const [open, setOpen] = useState(false);
  const actions = [
    onView && { label: 'View', icon: Eye, onClick: onView },
    onEdit && { label: 'Edit', icon: Pencil, onClick: onEdit },
    ...extraActions,
    onDelete && { label: 'Delete', icon: Trash2, onClick: onDelete, danger: true },
  ].filter(Boolean);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 4, color: '#6b7280', display: 'flex' }}>
        <MoreVertical size={16} />
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 10 }} />
          <div style={{ position: 'absolute', right: 0, top: '100%', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.12)', zIndex: 20, minWidth: 140, overflow: 'hidden' }}>
            {actions.map(a => (
              <button key={a.label}
                onClick={() => { a.onClick(); setOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: a.danger ? '#ef4444' : '#374151', textAlign: 'left' }}
                onMouseEnter={e => e.currentTarget.style.background = a.danger ? '#fef2f2' : '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <a.icon size={14} /> {a.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
