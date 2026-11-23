import { GraduationCap } from 'lucide-react';

export default function AuthLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5490 50%, #1a3254 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 48, height: 48, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={28} color="#1e3a5f" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <h1 style={{ color: '#fff', fontWeight: 800, fontSize: 24, lineHeight: 1 }}>CAMPUS360</h1>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>University Management System</p>
            </div>
          </div>
        </div>
        <div style={{ background: '#fff', borderRadius: 16, padding: 36, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          {children}
        </div>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 24 }}>
          © {new Date().getFullYear()} CAMPUS360. All rights reserved.
        </p>
      </div>
    </div>
  );
}
