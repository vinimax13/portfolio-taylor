import type { Metadata } from "next";
import AdminShell from "./AdminShell";
import "./admin.css";
import { GeistSans } from "geist/font/sans";

export const metadata: Metadata = {
  title: "Nitro Repacks - Admin",
};

import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/nitro-repacks/admin/login");
  }

  return (
    <div className={`admin-light-theme bg-slate-50 text-slate-900 ${GeistSans.className}`} style={{ colorScheme: 'light' }}>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}

