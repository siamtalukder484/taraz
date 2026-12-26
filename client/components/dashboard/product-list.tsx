"use client";

import { useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api";
import { useOnHide } from "@/lib/use-on-hide";
import { formatDate, formatPrice } from "@/lib/format";
import type { Category, Pagination, Product } from "@/lib/types";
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

type ListData = { products: Product[]; pagination: Pagination };
type CategoryList = { categories: Category[] };

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Best selling" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
];

export default function ProductList() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useOnHide(() => setNotice(""));

  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  const query = new URLSearchParams({ status, sort, page: String(page), limit: "20" });
  for (const [key, value] of Object.entries({ search, category, subCategory, minPrice, maxPrice })) {
    if (value) query.set(key, value);
  }
  const list = useApiQuery<ListData>(`/products?${query}`);

  const categories = useApiQuery<CategoryList>("/categories?level=top&status=all&sort=name_asc&limit=100");
  const subCategories = useApiQuery<CategoryList>(
    category ? `/categories?parent=${category}&status=all&sort=name_asc&limit=100` : null
  );

  const products = list.data?.products ?? [];
  const priceError = minPrice && maxPrice && Number(minPrice) > Number(maxPrice);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await api(`/products/${deleting._id}`, { method: "DELETE" });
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
        title="Products"
        subtitle="Everything in the catalog."
        action={
          <Link href="/dashboard/products/new" className={primaryButton}>
            New product
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap gap-2">
        <DebouncedInput
          type="search"
          placeholder="Search name, SKU or brand"
          value={search}
          onChange={filter(setSearch)}
          className="w-full sm:w-64"
        />
        <Select
          value={category}
          onChange={(value) => {
            filter(setCategory)(value);
            setSubCategory("");
          }}
          options={[
            { value: "", label: "All categories" },
            ...(categories.data?.categories ?? []).map((c) => ({ value: c._id, label: c.name })),
          ]}
        />
        {category && (
          <Select
            value={subCategory}
            onChange={filter(setSubCategory)}
            options={[
              { value: "", label: "All sub-categories" },
              ...(subCategories.data?.categories ?? []).map((c) => ({ value: c._id, label: c.name })),
            ]}
          />
        )}
        <DebouncedInput type="number" min={0} placeholder="Min price" value={minPrice} onChange={filter(setMinPrice)} className="w-28" />
        <DebouncedInput type="number" min={0} placeholder="Max price" value={maxPrice} onChange={filter(setMaxPrice)} className="w-28" />
        <Select value={status} onChange={filter(setStatus)} options={STATUS_OPTIONS} />
        <Select value={sort} onChange={filter(setSort)} options={SORT_OPTIONS} />
      </div>
      {priceError && <p className="mt-2 text-xs text-danger">Min price is above max price.</p>}

      {notice && <p className="mt-4 rounded-md border border-ok/30 bg-ok/5 px-3 py-2 text-sm text-ok">{notice}</p>}

      <TableShell
        loading={list.loading}
        empty={!products.length}
        error={list.error}
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Price</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Updated</th>
            <th className="px-4 py-3 font-medium sr-only">Actions</th>
          </tr>
        }
      >
        {products.map((p) => (
          <tr key={p._id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {p.images[0] ? <Thumb src={p.images[0].url} alt="" size={44} /> : <ImagePlaceholder size={44} />}
                <div className="min-w-0">
                  <Link href={`/dashboard/products/${p._id}`} className="font-medium hover:text-brand">
                    {p.name}
                  </Link>
                  <p className="truncate text-xs text-muted">
                    {[p.sku, p.brand].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
              </div>
            </td>
            <td className="px-4 py-3">
              {p.category?.name}
              {p.subCategory && <span className="text-muted"> › {p.subCategory.name}</span>}
            </td>
            <td className="whitespace-nowrap px-4 py-3 tabular-nums">
              {formatPrice(p.price)}
              {p.compareAtPrice != null && (
                <span className="ml-2 text-xs text-muted line-through">{formatPrice(p.compareAtPrice)}</span>
              )}
            </td>
            <td className="px-4 py-3">
              <StatusBadge active={p.isActive} />
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(p.updatedAt)}</td>
            <td className="whitespace-nowrap px-4 py-3 text-right">
              <Link href={`/dashboard/products/${p._id}`} className="font-medium text-brand hover:underline">
                Edit
              </Link>
              <button
                onClick={() => {
                  setDeleteError("");
                  setDeleting(p);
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

      {deleting && (
        <ConfirmDelete
          title="Delete product?"
          message={<>“{deleting.name}” and its images will be deleted. This can&apos;t be undone.</>}
          error={deleteError}
          busy={deleteBusy}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
