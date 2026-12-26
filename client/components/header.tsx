"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { isStaff } from "@/lib/roles";

export default function Header() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          Taraz
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {loading ? null : user ? (
            <>
              {isStaff(user) && (
                <Link href="/dashboard" className="hover:text-brand">
                  Dashboard
                </Link>
              )}
              <Link href="/account" className="hover:text-brand">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="text-muted hover:text-foreground">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-brand">
                Log in
              </Link>
              <Link href="/register" className="rounded-md bg-brand px-3 py-1.5 font-medium text-white hover:bg-brand-dark">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
