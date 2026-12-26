"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

// Shows the dashboard only to admins. The API checks the role again on every
// request, so this guard is for the user experience, not the security.
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/dashboard/login");
  }, [user, loading, router]);

  if (!user) {
    return <p className="m-auto text-sm text-muted">Loading…</p>;
  }

  if (user.role !== "admin") {
    return (
      <div className="m-auto max-w-sm px-4 text-center">
        <h1 className="text-xl font-semibold">No admin access</h1>
        <p className="mt-2 text-sm text-muted">
          You are logged in as {user.email}, which is not an admin account.
        </p>
        <div className="mt-6 flex justify-center gap-3 text-sm">
          <Link href="/" className="rounded-md border border-line px-4 py-2 font-medium hover:bg-surface">
            Go to store
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.replace("/dashboard/login");
            }}
            className="rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
          >
            Log in as admin
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
