"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/users", label: "All users" },
  { href: "/dashboard/staff", label: "Moderators & admins" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-surface md:min-h-screen md:w-60 md:border-r md:border-b-0">
      <div className="flex h-16 items-center gap-2 px-5">
        <span className="text-lg font-semibold tracking-tight">Taraz</span>
        <span className="rounded bg-brand/10 px-1.5 py-0.5 text-xs font-medium text-brand">Admin</span>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {LINKS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-md px-3 py-2 text-sm transition ${
                active ? "bg-brand/10 font-medium text-brand" : "text-muted hover:bg-background hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-line p-4 text-sm md:block">
        <p className="truncate font-medium">{user?.name}</p>
        <p className="truncate text-xs text-muted">{user?.email}</p>
        <div className="mt-3 flex gap-3 text-xs">
          <Link href="/" className="text-muted hover:text-foreground">
            View store
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.replace("/dashboard/login");
            }}
            className="text-muted hover:text-foreground"
          >
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}
