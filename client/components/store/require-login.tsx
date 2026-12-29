"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { loginPath } from "@/lib/next-path";

// Shows its content to logged-in customers; sends anyone else to log in and come back.
// The API checks again, so this is only for the experience.
export default function RequireLogin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(loginPath(pathname));
  }, [user, loading, router, pathname]);

  if (!user) {
    return (
      <p role="status" className="mt-8 text-muted">
        Loading…
      </p>
    );
  }
  // key: another person logging in never sees the previous one's page.
  return <div key={user._id}>{children}</div>;
}
