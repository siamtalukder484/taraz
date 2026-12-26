import type { Metadata } from "next";
import { Suspense } from "react";
import Sidebar from "@/components/dashboard/sidebar";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Taraz Admin" } };

// Always renders {children}; each page checks access with <StaffGuard>.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      {/* The sidebar reads the URL to highlight the current link, so it streams in;
          the fallback keeps its space so the page doesn't shift. */}
      <Suspense fallback={<div className="h-16 shrink-0 border-b border-line bg-surface md:h-screen md:w-60 md:border-r md:border-b-0" />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 flex-1 px-4 py-8 md:px-8">{children}</main>
    </div>
  );
}
