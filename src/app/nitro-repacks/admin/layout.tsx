import type { Metadata } from "next";
import AdminShell from "./AdminShell";
import "./admin.css";
import { GeistSans } from "geist/font/sans";

export const metadata: Metadata = {
  title: "Nitro Repacks - Admin",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Authentication temporarily disabled
  return (
    <div className={`admin-light-theme bg-slate-50 text-slate-900 ${GeistSans.className}`} style={{ colorScheme: 'light' }}>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
