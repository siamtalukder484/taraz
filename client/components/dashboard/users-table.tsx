"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/auth-context";

export type RoleTab = { label: string; roles: User["role"][] };

type Pagination = { page: number; limit: number; total: number; pages: number };
type Result = { key: string; users: User[]; pagination: Pagination | null; error: string };

const LIMIT = 20;

const ROLE_STYLES: Record<User["role"], string> = {
  admin: "bg-brand/10 text-brand",
  moderator: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  customer: "bg-foreground/5 text-muted",
};

export default function UsersTable({ tabs }: { tabs: RoleTab[] }) {
  const [tab, setTab] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result>({ key: "", users: [], pagination: null, error: "" });

  // Wait until typing pauses before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (tabs[tab].roles.length) query.set("role", tabs[tab].roles.join(","));
  if (search) query.set("search", search);
  const key = query.toString();
  // The data on screen belongs to an older query until the new one arrives.
  const loading = result.key !== key;

  useEffect(() => {
    let active = true;
    api<{ users: User[]; pagination: Pagination }>(`/users?${key}`)
      .then(({ data }) => active && setResult({ key, ...data, error: "" }))
      .catch((err) => {
        const error = err instanceof ApiError ? err.message : "Could not load users";
        if (active) setResult({ key, users: [], pagination: null, error });
      });
    return () => {
      active = false;
    };
  }, [key]);

  const { users, pagination, error } = result;

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg border border-line bg-surface p-1 text-sm">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              onClick={() => {
                setTab(i);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1.5 transition ${
                i === tab ? "bg-brand text-white" : "text-muted hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search name or email"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 sm:w-64"
        />
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className={`w-full text-left text-sm transition-opacity ${loading ? "opacity-50" : ""}`}>
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Verified</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-muted">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[u.role]}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">{u.isEmailVerified ? "Yes" : <span className="text-muted">No</span>}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">
                  {new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && (
          <p className={`px-4 py-10 text-center text-sm ${error ? "text-danger" : "text-muted"}`}>
            {error || (loading ? "Loading…" : "No users found.")}
          </p>
        )}
      </div>

      {pagination && pagination.total > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>
            {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1 || loading}
              className="rounded-md border border-line px-3 py-1.5 hover:bg-surface disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= pagination.pages || loading}
              className="rounded-md border border-line px-3 py-1.5 hover:bg-surface disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
