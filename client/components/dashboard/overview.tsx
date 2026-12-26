"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";

type Counts = { total: number; customer: number; moderator: number; admin: number };

const CARDS: { key: keyof Counts; label: string; href: string }[] = [
  { key: "total", label: "All users", href: "/dashboard/users" },
  { key: "customer", label: "Customers", href: "/dashboard/users" },
  { key: "moderator", label: "Moderators", href: "/dashboard/staff" },
  { key: "admin", label: "Admins", href: "/dashboard/staff" },
];

export default function Overview() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ counts: Counts }>("/users/stats")
      .then(({ data }) => setCounts(data.counts))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load counts"));
  }, []);

  if (error) return <p className="mt-6 text-sm text-danger">{error}</p>;

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map(({ key, label, href }) => (
        <Link
          key={key}
          href={href}
          className="rounded-lg border border-line bg-surface p-5 transition hover:border-brand/40"
        >
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{counts ? counts[key] : "–"}</p>
        </Link>
      ))}
    </div>
  );
}
