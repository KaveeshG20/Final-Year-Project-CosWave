import AdminLayout from '../components/layout/AdminLayout';
import AdminStatsSection from '../sections/admin/AdminStatsSection';

export default function AdminDashboardPage() {
  return (
    <AdminLayout>
      <AdminStatsSection />
    </AdminLayout>
  );
}
