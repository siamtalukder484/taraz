"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function AccountView() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (!user) {
    return <p className="mx-auto mt-20 text-sm text-muted">Loading…</p>;
  }

  const rows: [string, React.ReactNode][] = [
    ["Name", user.name],
    ["Email", user.email],
    ["Account type", user.role[0].toUpperCase() + user.role.slice(1)],
    ["Email verified", user.isEmailVerified ? "Yes" : "No"],
    ["Member since", new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: "long" })],
  ];

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Hello, {user.name.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-muted">Your account details.</p>

      <nav aria-label="Account pages" className="mt-8 grid gap-3 sm:grid-cols-2">
        {[
          { href: "/account/orders", title: "My orders", text: "Follow or cancel an order" },
          { href: "/account/addresses", title: "My addresses", text: "Where we deliver" },
        ].map((page) => (
          <Link key={page.href} href={page.href} className="rounded-md border border-line bg-surface p-4 hover:border-brand">
            <span className="font-medium">{page.title}</span>
            <span className="block text-sm text-muted">{page.text}</span>
          </Link>
        ))}
      </nav>

      <dl className="mt-8 divide-y divide-line rounded-lg border border-line bg-surface">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <button
        onClick={async () => {
          await logout();
          router.push("/login");
        }}
        className="mt-6 rounded-md border border-line px-4 py-2 text-sm font-medium hover:bg-surface"
      >
        Log out
      </button>
    </section>
  );
}
