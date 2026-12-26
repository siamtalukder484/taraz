import type { Metadata } from "next";
import Overview from "@/components/dashboard/overview";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted">Accounts on Taraz by role.</p>
      <Overview />
    </>
  );
}
