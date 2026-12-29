"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { isStaff } from "@/lib/roles";

export default function AccountNav() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <nav aria-label="Account" className="flex min-h-9 items-center gap-4 text-sm">
      {loading ? null : user ? (
        <>
          {isStaff(user) && (
            <Link href="/dashboard" className="hover:text-brand">
              Dashboard
            </Link>
          )}
          <Link href="/account" className="max-w-32 truncate hover:text-brand">
            {user.name}
          </Link>
          <button onClick={handleLogout} className="whitespace-nowrap text-muted hover:text-foreground">
            Log out
          </button>
        </>
      ) : (
        <>
          <Link href="/login" className="whitespace-nowrap hover:text-brand">
            Log in
          </Link>
          <Link href="/register" className="rounded-md bg-brand px-3 py-1.5 font-medium whitespace-nowrap text-white hover:bg-brand-dark">
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}
