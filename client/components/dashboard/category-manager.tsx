"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api";
import { useOnHide } from "@/lib/use-on-hide";
import { formatDate } from "@/lib/format";
import type { Category, Pagination } from "@/lib/types";
import {
  ConfirmDelete,
  DebouncedInput,
  PageHeader,
  PaginationBar,
  STATUS_OPTIONS,
  Select,
  StatusBadge,
  TableShell,
  primaryButton,
} from "./controls";
import { ImagePlaceholder, Thumb } from "./image-input";
import CategoryForm from "./category-form";

type Level = "top" | "sub";
type ListData = { categories: Category[]; pagination: Pagination };

const SORT_OPTIONS = [
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

const TEXT = {
  top: { title: "Categories", one: "category", subtitle: "Top-level groups of products, e.g. Men, Women, Kids." },
  sub: { title: "Sub-categories", one: "sub-category", subtitle: "Groups inside a category, e.g. Men › Shirts." },
};

// The categories and sub-categories pages: the same list with a level switch.
export default function CategoryManager({ level }: { level: Level }) {
  const text = TEXT[level];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name_asc");
  const [parent, setParent] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useOnHide(() => setNotice(""));

  // Changing a filter goes back to page 1.
  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  const query = new URLSearchParams({ level, status, sort, page: String(page), limit: "20" });
  if (search) query.set("search", search);
  if (level === "sub" && parent) query.set("parent", parent);
  const list = useApiQuery<ListData>(`/categories?${query}`);

  // Top-level categories, for the parent filter and the form.
  const parents = useApiQuery<ListData>(level === "sub" ? "/categories?level=top&status=all&sort=name_asc&limit=100" : null);
  const parentOptions = parents.data?.categories ?? [];

  const categories = list.data?.categories ?? [];

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await api(`/categories/${deleting._id}`, { method: "DELETE" });
      setNotice(`Deleted “${deleting.name}”.`);
      setDeleting(null);
      list.reload();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "Could not delete");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title={text.title}
        subtitle={text.subtitle}
        action={
          <button onClick={() => setEditing("new")} className={primaryButton} disabled={level === "sub" && !parentOptions.length}>
            New {text.one}
          </button>
        }
      />
      {level === "sub" && parents.data && !parentOptions.length && (
        <p className="mt-4 text-sm text-muted">Create a category first; sub-categories go inside one.</p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <DebouncedInput
          type="search"
          placeholder={`Search ${text.title.toLowerCase()}`}
          value={search}
          onChange={filter(setSearch)}
          className="w-full sm:w-64"
        />
        {level === "sub" && (
          <Select
            value={parent}
            onChange={filter(setParent)}
            options={[{ value: "", label: "All categories" }, ...parentOptions.map((c) => ({ value: c._id, label: c.name }))]}
          />
        )}
        <Select value={status} onChange={filter(setStatus)} options={STATUS_OPTIONS} />
        <Select value={sort} onChange={filter(setSort)} options={SORT_OPTIONS} />
      </div>

      {notice && <p className="mt-4 rounded-md border border-ok/30 bg-ok/5 px-3 py-2 text-sm text-ok">{notice}</p>}

      <TableShell
        loading={list.loading}
        empty={!categories.length}
        error={list.error}
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            {level === "sub" && <th className="px-4 py-3 font-medium">Category</th>}
            {level === "top" && <th className="px-4 py-3 font-medium">Sub-categories</th>}
            <th className="px-4 py-3 font-medium">Products</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Created</th>
            <th className="px-4 py-3 font-medium sr-only">Actions</th>
          </tr>
        }
      >
        {categories.map((c) => (
          <tr key={c._id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {c.image ? <Thumb src={c.image.url} alt="" /> : <ImagePlaceholder />}
                <div className="min-w-0">
                  <p className="font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted">/{c.slug}</p>
                </div>
              </div>
            </td>
            {level === "sub" && (
              <td className="px-4 py-3">
                {c.parent?.name}
                {c.parent && !c.parent.isActive && <span className="ml-1 text-xs text-muted">(inactive)</span>}
              </td>
            )}
            {level === "top" && <td className="px-4 py-3 tabular-nums">{c.subCategoryCount}</td>}
            <td className="px-4 py-3 tabular-nums">{c.productCount}</td>
            <td className="px-4 py-3">
              <StatusBadge active={c.isActive} />
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(c.createdAt)}</td>
            <td className="whitespace-nowrap px-4 py-3 text-right">
              <button onClick={() => setEditing(c)} className="font-medium text-brand hover:underline">
                Edit
              </button>
              <button
                onClick={() => {
                  setDeleteError("");
                  setDeleting(c);
                }}
                className="ml-4 text-danger hover:underline"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </TableShell>

      <PaginationBar pagination={list.data?.pagination} onPage={setPage} disabled={list.loading} />

      {editing && (
        <CategoryForm
          level={level}
          category={editing === "new" ? null : editing}
          parents={parentOptions}
          defaultParent={parent}
          onClose={() => setEditing(null)}
          onSaved={(saved, created) => {
            setEditing(null);
            setNotice(`${created ? "Created" : "Saved"} “${saved.name}”.`);
            list.reload();
          }}
        />
      )}

      {deleting && (
        <ConfirmDelete
          title={`Delete ${text.one}?`}
          message={
            <>
              “{deleting.name}” will be deleted. This can&apos;t be undone. A {text.one} that still has
              {level === "top" ? " sub-categories or" : ""} products can&apos;t be deleted.
            </>
          }
          error={deleteError}
          busy={deleteBusy}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
