"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { isAdmin, isStaff } from "@/lib/roles";

const SECTIONS = [
  {
    title: "Sales",
    adminOnly: true,
    links: [{ href: "/dashboard/orders", label: "Orders" }],
  },
  {
    title: "Catalog",
    adminOnly: false,
    links: [
      { href: "/dashboard/products", label: "Products" },
      { href: "/dashboard/stock", label: "Stock" },
      { href: "/dashboard/categories", label: "Categories" },
      { href: "/dashboard/subcategories", label: "Sub-categories" },
    ],
  },
  {
    title: "People",
    adminOnly: true,
    links: [
      { href: "/dashboard/users", label: "All users" },
      { href: "/dashboard/staff", label: "Moderators & admins" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  if (!isStaff(user)) return null;

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-md px-3 py-2 text-sm transition ${
      active ? "bg-brand/10 font-medium text-brand" : "text-muted hover:bg-background hover:text-foreground"
    }`;
  // "/dashboard/products/new" keeps "Products" highlighted.
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-surface md:sticky md:top-0 md:h-screen md:w-60 md:border-r md:border-b-0">
      <div className="flex h-16 items-center gap-2 px-5">
        <span className="text-lg font-semibold tracking-tight">Taraz</span>
        <span className="rounded bg-brand/10 px-1.5 py-0.5 text-xs font-medium capitalize text-brand">{user?.role}</span>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        <Link href="/dashboard" aria-current={pathname === "/dashboard" ? "page" : undefined} className={linkClass(pathname === "/dashboard")}>
          Overview
        </Link>
        {SECTIONS.filter((s) => !s.adminOnly || isAdmin(user)).map((section) => (
          <div key={section.title} className="flex gap-1 md:mt-4 md:flex-col">
            <p className="hidden px-3 pb-1 text-xs font-medium uppercase tracking-wide text-muted md:block">{section.title}</p>
            {section.links.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={linkClass(isActive(href))}>
                {label}
              </Link>
            ))}
          </div>
        ))}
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
