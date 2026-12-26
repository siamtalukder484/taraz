import type { Metadata } from "next";
import AdminGuard from "@/components/dashboard/admin-guard";
import Sidebar from "@/components/dashboard/sidebar";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Taraz Admin" } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-8 md:px-8">{children}</main>
      </div>
    </AdminGuard>
  );
}
