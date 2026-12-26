import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import UsersTable, { type RoleTab } from "@/components/dashboard/users-table";

export const metadata: Metadata = { title: "All users" };

const TABS: RoleTab[] = [
  { label: "All", roles: [] },
  { label: "Customers", roles: ["customer"] },
  { label: "Moderators", roles: ["moderator"] },
  { label: "Admins", roles: ["admin"] },
];

export default function UsersPage() {
  return (
    <StaffGuard adminOnly>
      <h1 className="text-2xl font-semibold tracking-tight">All users</h1>
      <p className="mt-1 text-sm text-muted">Everyone with an account, newest first.</p>
      <UsersTable tabs={TABS} />
    </StaffGuard>
  );
}
