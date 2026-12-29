"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { isAdmin } from "@/lib/roles";
import { useApiQuery } from "@/lib/use-api";
import type { Pagination } from "@/lib/types";

type Counts = { total: number; customer: number; moderator: number; admin: number };
type Total = { pagination: Pagination };

function Card({ label, value, href }: { label: string; value: number | undefined; href: string }) {
  return (
    <Link href={href} className="rounded-lg border border-line bg-surface p-5 transition hover:border-brand/40">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value ?? "–"}</p>
    </Link>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted">{title}</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  );
}

export default function Overview() {
  const { user } = useAuth();
  // limit=1: only the totals in `pagination` are needed.
  const products = useApiQuery<Total>("/products?status=all&limit=1");
  const active = useApiQuery<Total>("/products?status=active&limit=1");
  const low = useApiQuery<Total>("/inventory?status=low&limit=1");
  const out = useApiQuery<Total>("/inventory?status=out&limit=1");
  const categories = useApiQuery<Total>("/categories?level=top&status=all&limit=1");
  const subs = useApiQuery<Total>("/categories?level=sub&status=all&limit=1");
  const users = useApiQuery<{ counts: Counts }>(isAdmin(user) ? "/users/stats" : null);
  const counts = users.data?.counts;
  const orders = (status: string) => (isAdmin(user) ? `/orders?status=${status}&limit=1` : null);
  const newOrders = useApiQuery<Total>(orders("confirmed"));
  const shipped = useApiQuery<Total>(orders("shipped"));
  const delivered = useApiQuery<Total>(orders("delivered"));
  const allOrders = useApiQuery<Total>(orders("all"));

  return (
    <>
      {isAdmin(user) && (
        <Section title="Orders">
          <Card label="New, to prepare" value={newOrders.data?.pagination.total} href="/dashboard/orders" />
          <Card label="Shipped" value={shipped.data?.pagination.total} href="/dashboard/orders" />
          <Card label="Delivered" value={delivered.data?.pagination.total} href="/dashboard/orders" />
          <Card label="All orders" value={allOrders.data?.pagination.total} href="/dashboard/orders" />
        </Section>
      )}
      <Section title="Catalog">
        <Card label="Products" value={products.data?.pagination.total} href="/dashboard/products" />
        <Card label="Active products" value={active.data?.pagination.total} href="/dashboard/products" />
        <Card label="Running low" value={low.data?.pagination.total} href="/dashboard/stock" />
        <Card label="Out of stock" value={out.data?.pagination.total} href="/dashboard/stock" />
        <Card label="Categories" value={categories.data?.pagination.total} href="/dashboard/categories" />
        <Card label="Sub-categories" value={subs.data?.pagination.total} href="/dashboard/subcategories" />
      </Section>
      {isAdmin(user) && (
        <Section title="People">
          <Card label="All users" value={counts?.total} href="/dashboard/users" />
          <Card label="Customers" value={counts?.customer} href="/dashboard/users" />
          <Card label="Moderators" value={counts?.moderator} href="/dashboard/staff" />
          <Card label="Admins" value={counts?.admin} href="/dashboard/staff" />
        </Section>
      )}
    </>
  );
}
