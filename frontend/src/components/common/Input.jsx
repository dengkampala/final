import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label, type = 'text', error, helper, icon: Icon, required,
  style = {}, containerStyle = {}, ...props
}) {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', ...containerStyle }}>
      {label && (
        <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
          {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        )}
        <input
          type={inputType}
          style={{
            width: '100%', padding: `9px ${isPassword ? '40px' : '12px'} 9px ${Icon ? '36px' : '12px'}`,
            border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`, borderRadius: '6px',
            fontSize: '14px', outline: 'none', background: '#fff', color: '#111827',
            transition: 'border-color 0.15s', boxSizing: 'border-box', ...style,
          }}
          onFocus={e => { e.target.style.borderColor = '#1e3a5f'; e.target.style.boxShadow = '0 0 0 3px rgba(30,58,95,0.1)'; }}
          onBlur={e => { e.target.style.borderColor = error ? '#ef4444' : '#d1d5db'; e.target.style.boxShadow = 'none'; }}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setShowPass(s => !s)}
            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: 0 }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p style={{ fontSize: '12px', color: '#ef4444' }}>{error}</p>}
      {helper && !error && <p style={{ fontSize: '12px', color: '#6b7280' }}>{helper}</p>}
    </div>
  );
}
