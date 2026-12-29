"use client";

import { useState } from "react";
import Link from "next/link";
import { useApiQuery } from "@/lib/use-api";
import { useOnHide } from "@/lib/use-on-hide";
import { LOW_STOCK, variantName } from "@/lib/stock";
import type { Pagination, StockItem } from "@/lib/types";
import { DebouncedInput, Modal, PageHeader, PaginationBar, Select, TableShell } from "./controls";
import { ImagePlaceholder, Thumb } from "./image-input";
import StockEditor from "./stock-editor";

const STATUS_OPTIONS = [
  { value: "all", label: "All products" },
  { value: "low", label: "Running low" },
  { value: "out", label: "Out of stock" },
  { value: "in", label: "In stock" },
];

// What needs attention, e.g. "Out: Black, M. Low: Pink, L (3)."
function Attention({ item }: { item: StockItem }) {
  if (item.total === 0) return <span className="text-danger">Out of stock</span>;
  const out = item.variants.filter((v) => v.stock === 0).map(variantName);
  const low = item.variants
    .filter((v) => v.stock > 0 && v.stock <= LOW_STOCK)
    .map((v) => [variantName(v), `(${v.stock})`].filter(Boolean).join(" "));
  const short = (names: string[]) => names.slice(0, 3).join("; ") + (names.length > 3 ? ` and ${names.length - 3} more` : "");
  if (!out.length && !low.length) return <span className="text-muted">Nothing</span>;
  return (
    <>
      {out.length > 0 && <p className="text-danger">Out: {short(out)}</p>}
      {low.length > 0 && <p>Low: {short(low)}</p>}
    </>
  );
}

export default function StockList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<StockItem | null>(null);
  const [notice, setNotice] = useState("");
  useOnHide(() => {
    setNotice("");
    setEditing(null);
  });

  const query = new URLSearchParams({ status, page: String(page), limit: "20" });
  if (search) query.set("search", search);
  const list = useApiQuery<{ items: StockItem[]; pagination: Pagination }>(`/inventory?${query}`);
  const items = list.data?.items ?? [];

  return (
    <>
      <PageHeader title="Stock" subtitle="How many of each size and color you have. Shoppers can't order more than this." />
      <div className="mt-6 flex flex-wrap gap-2">
        <DebouncedInput
          type="search"
          placeholder="Search name, SKU or brand"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          className="w-full sm:w-64"
        />
        <Select
          aria-label="Stock level"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
        />
      </div>

      {notice && <p className="mt-4 rounded-md border border-ok/30 bg-ok/5 px-3 py-2 text-sm text-ok">{notice}</p>}

      <TableShell
        loading={list.loading}
        empty={!items.length}
        error={list.error}
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 text-right font-medium">Total</th>
            <th className="px-4 py-3 font-medium">Needs attention</th>
            <th className="px-4 py-3 font-medium sr-only">Actions</th>
          </tr>
        }
      >
        {items.map((item) => (
          <tr key={item.product._id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {item.product.image ? <Thumb src={item.product.image.url} alt="" size={44} /> : <ImagePlaceholder size={44} />}
                <div className="min-w-0">
                  <Link href={`/dashboard/products/${item.product._id}`} className="font-medium hover:text-brand">
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {[item.product.sku, !item.product.isActive && "Hidden from the store"].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
            </td>
            <td className="px-4 py-3 text-right font-medium tabular-nums">{item.total}</td>
            <td className="px-4 py-3">
              <Attention item={item} />
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-right">
              <button onClick={() => setEditing(item)} className="font-medium text-brand hover:underline">
                Edit stock
              </button>
            </td>
          </tr>
        ))}
      </TableShell>

      <PaginationBar pagination={list.data?.pagination} onPage={setPage} disabled={list.loading} />

      {editing && (
        <Modal title={editing.product.name} onClose={() => setEditing(null)}>
          <StockEditor
            key={editing.product._id}
            item={editing}
            onSaved={(saved) => {
              setEditing(null);
              setNotice(`Saved stock of “${saved.product.name}”. Total: ${saved.total}.`);
              list.reload();
            }}
          />
        </Modal>
      )}
    </>
  );
}
