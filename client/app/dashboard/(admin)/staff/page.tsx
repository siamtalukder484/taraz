import type { Metadata } from "next";
import UsersTable, { type RoleTab } from "@/components/dashboard/users-table";

export const metadata: Metadata = { title: "Moderators & admins" };

const TABS: RoleTab[] = [
  { label: "All staff", roles: ["moderator", "admin"] },
  { label: "Moderators", roles: ["moderator"] },
  { label: "Admins", roles: ["admin"] },
];

export default function StaffPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Moderators & admins</h1>
      <p className="mt-1 text-sm text-muted">Accounts that can manage the store.</p>
      <UsersTable tabs={TABS} />
    </>
  );
}
