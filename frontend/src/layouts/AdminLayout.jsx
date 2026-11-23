import DashboardLayout from '../components/layout/DashboardLayout';
import { AdminSidebar } from '../components/layout/Sidebar';

export default function AdminLayout({ children }) {
  return <DashboardLayout sidebar={AdminSidebar}>{children}</DashboardLayout>;
}
