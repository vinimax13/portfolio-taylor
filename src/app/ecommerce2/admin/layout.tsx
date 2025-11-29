import type { Metadata } from "next";
import AdminShell from "./AdminShell";
import "./admin.css";

export const metadata: Metadata = {
  title: "E-commerce 2.0 - Admin",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-light-theme bg-slate-50 text-slate-900" style={{ colorScheme: 'light' }}>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}

