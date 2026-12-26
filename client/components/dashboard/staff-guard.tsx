"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { isAdmin, isStaff } from "@/lib/roles";

// Wrap each dashboard page's content in this. It shows the content to admins and
// moderators (or admins only with `adminOnly`). It lives in the pages, not the
// layout, because a layout must always render {children} for Next.js to check
// instant navigation. The API checks roles again on every request, so this guard
// is for the user experience, not the security.
export default function StaffGuard({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/dashboard/login");
  }, [user, loading, router]);

  if (!user) {
    return <p className="mt-20 text-center text-sm text-muted">Loading…</p>;
  }

  if (!isStaff(user)) {
    return (
      <div className="mx-auto mt-20 max-w-sm px-4 text-center">
        <h1 className="text-xl font-semibold">No dashboard access</h1>
        <p className="mt-2 text-sm text-muted">
          You are logged in as {user.email}, which is not an admin or moderator account.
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
            Log in as staff
          </button>
        </div>
      </div>
    );
  }

  if (adminOnly && !isAdmin(user)) {
    return (
      <div className="mt-20 text-center">
        <h1 className="text-xl font-semibold">Admins only</h1>
        <p className="mt-2 text-sm text-muted">Moderators can manage categories and products.</p>
      </div>
    );
  }

  return <>{children}</>;
}
