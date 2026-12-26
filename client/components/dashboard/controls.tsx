"use client";

import { useEffect, useRef, useState } from "react";
import type { Pagination } from "@/lib/types";

const control =
  "rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// A text input that reports its value after typing pauses.
export function DebouncedInput({
  value,
  onChange,
  delay = 350,
  className = "",
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  delay?: number;
}) {
  const [text, setText] = useState(value);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onChangeRef.current(text), delay);
    return () => clearTimeout(timer);
  }, [text, value, delay]);

  return <input {...props} value={text} onChange={(e) => setText(e.target.value)} className={`${control} ${className}`} />;
}

export function Select({
  value,
  onChange,
  options,
  className = "",
  ...props
}: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select {...props} value={value} onChange={(e) => onChange(e.target.value)} className={`${control} ${className}`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        active ? "bg-ok/10 text-ok" : "bg-foreground/5 text-muted"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export function PaginationBar({
  pagination,
  onPage,
  disabled,
}: {
  pagination: Pagination | null | undefined;
  onPage: (page: number) => void;
  disabled?: boolean;
}) {
  if (!pagination || pagination.total === 0) return null;
  const { page, limit, total, pages } = pagination;
  const button = "rounded-md border border-line px-3 py-1.5 hover:bg-surface disabled:opacity-50";
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-muted">
      <span>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </span>
      <div className="flex items-center gap-2">
        <button onClick={() => onPage(page - 1)} disabled={page <= 1 || disabled} className={button}>
          Previous
        </button>
        <span className="px-1">
          Page {page} of {pages}
        </span>
        <button onClick={() => onPage(page + 1)} disabled={page >= pages || disabled} className={button}>
          Next
        </button>
      </div>
    </div>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-lg bg-surface p-6 shadow-xl`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-xl leading-none text-muted hover:text-foreground">
            ×
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDelete({
  title,
  message,
  error,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  message: React.ReactNode;
  error?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-muted">{message}</p>
      {error && <p className="mt-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">{error}</p>}
      <div className="mt-6 flex justify-end gap-2 text-sm">
        <button onClick={onClose} className="rounded-md border border-line px-4 py-2 font-medium hover:bg-background">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={busy}
          className="rounded-md bg-danger px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

export function TableShell({
  loading,
  empty,
  error,
  head,
  children,
}: {
  loading: boolean;
  empty: boolean;
  error?: string;
  head: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
      <table className={`w-full text-left text-sm transition-opacity ${loading ? "opacity-50" : ""}`}>
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">{head}</thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {(empty || error) && (
        <p className={`px-4 py-10 text-center text-sm ${error ? "text-danger" : "text-muted"}`}>
          {error || (loading ? "Loading…" : "Nothing found.")}
        </p>
      )}
    </div>
  );
}

export const primaryButton =
  "rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60";
export const controlClass = control;
