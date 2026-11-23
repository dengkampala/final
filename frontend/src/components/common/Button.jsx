import { Loader2 } from 'lucide-react';

const variants = {
  primary: { bg: '#1e3a5f', color: '#fff', border: 'none', hover: '#2d5490' },
  secondary: { bg: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', hover: '#e5e7eb' },
  danger: { bg: '#ef4444', color: '#fff', border: 'none', hover: '#dc2626' },
  ghost: { bg: 'transparent', color: '#374151', border: 'none', hover: '#f3f4f6' },
  outline: { bg: 'transparent', color: '#1e3a5f', border: '1px solid #1e3a5f', hover: '#f0f4f8' },
};

const sizes = {
  sm: { padding: '6px 12px', fontSize: '13px' },
  md: { padding: '9px 18px', fontSize: '14px' },
  lg: { padding: '12px 24px', fontSize: '15px' },
};

export default function Button({
  children, variant = 'primary', size = 'md', loading = false,
  disabled = false, onClick, type = 'button', fullWidth = false,
  icon: Icon, style = {}, ...props
}) {
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        background: v.bg, color: v.color, border: v.border,
        padding: s.padding, fontSize: s.fontSize, fontWeight: 500,
        borderRadius: '6px', cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1, transition: 'all 0.15s',
        width: fullWidth ? '100%' : 'auto', ...style,
      }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.background = v.hover; }}
      onMouseLeave={e => { e.currentTarget.style.background = v.bg; }}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
}
