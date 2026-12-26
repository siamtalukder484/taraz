import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import Overview from "@/components/dashboard/overview";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return (
    <StaffGuard>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted">A quick look at the store.</p>
      <Overview />
    </StaffGuard>
  );
}
