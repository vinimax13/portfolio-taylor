import AdminShell from "../admin/AdminShell";
import "../admin/admin.css";
import { GeistSans } from "geist/font/sans";

export default function SalesDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`admin-light-theme bg-slate-50 text-slate-900 ${GeistSans.className}`} style={{ colorScheme: 'light' }}>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
