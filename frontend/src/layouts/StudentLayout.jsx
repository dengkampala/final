import DashboardLayout from '../components/layout/DashboardLayout';
import { StudentSidebar } from '../components/layout/Sidebar';

export default function StudentLayout({ children }) {
  return <DashboardLayout sidebar={StudentSidebar}>{children}</DashboardLayout>;
}
