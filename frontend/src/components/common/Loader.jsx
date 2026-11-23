export default function Loader({ size = 40, text = 'Loading...', fullPage = false }) {
  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: size, height: size, border: `3px solid #e5e7eb`,
        borderTop: `3px solid #1e3a5f`, borderRadius: '50%', animation: 'spin 0.8s linear infinite',
      }} />
      {text && <p style={{ color: '#6b7280', fontSize: 14 }}>{text}</p>}
    </div>
  );

  if (fullPage) return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.8)', zIndex: 9999 }}>
      {content}
    </div>
  );

  return <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>{content}</div>;
}
