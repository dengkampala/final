import { useState } from 'react';
import Topbar from './Topbar';

export default function DashboardLayout({ sidebar: Sidebar, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 0 : 260;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb' }}>
      <Sidebar collapsed={collapsed} />
      <div style={{ flex: 1, marginLeft: sidebarWidth, transition: 'margin-left 0.25s', minWidth: 0 }}>
        <Topbar onMenuClick={() => setCollapsed(c => !c)} />
        <main style={{ padding: 24, minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
