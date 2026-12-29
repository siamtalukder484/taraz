"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { PAYMENT_LABELS, STATUS_LABELS, formatDateTime } from "@/lib/orders";
import { useApiQuery } from "@/lib/use-api";
import type { AdminOrderRow, Pagination } from "@/lib/types";
import OrderStatusBadge from "@/components/order-status";
import { DebouncedInput, PageHeader, PaginationBar, Select, TableShell } from "./controls";

const STATUS_OPTIONS = [
  { value: "all", label: "All orders" },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

export default function OrdersList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const filter = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  const query = new URLSearchParams({ status, page: String(page), limit: "20" });
  if (search) query.set("search", search);
  const list = useApiQuery<{ orders: AdminOrderRow[]; pagination: Pagination }>(`/orders?${query}`);
  const orders = list.data?.orders ?? [];

  return (
    <>
      <PageHeader title="Orders" subtitle="Newest first." />
      <div className="mt-6 flex flex-wrap gap-2">
        <DebouncedInput
          type="search"
          placeholder="Search order number, name or phone"
          value={search}
          onChange={filter(setSearch)}
          className="w-full sm:w-80"
        />
        <Select aria-label="Status" value={status} onChange={filter(setStatus)} options={STATUS_OPTIONS} />
      </div>
      <TableShell
        loading={list.loading}
        empty={!orders.length}
        error={list.error}
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Order</th>
            <th className="px-4 py-3 font-medium">Deliver to</th>
            <th className="px-4 py-3 text-right font-medium">Items</th>
            <th className="px-4 py-3 text-right font-medium">Total</th>
            <th className="px-4 py-3 font-medium">Payment</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        }
      >
        {orders.map((o) => (
          <tr key={o._id}>
            <td className="px-4 py-3 whitespace-nowrap">
              <Link href={`/dashboard/orders/${o._id}`} className="font-medium text-brand hover:underline">
                {o.orderNumber}
              </Link>
              <p className="text-xs text-muted">{formatDateTime(o.createdAt)}</p>
            </td>
            <td className="px-4 py-3">
              {o.address.name}
              <p className="text-xs text-muted">
                {o.address.phone}, {o.address.district}
              </p>
            </td>
            <td className="px-4 py-3 text-right tabular-nums">{o.itemCount}</td>
            <td className="px-4 py-3 text-right font-medium tabular-nums">{formatPrice(o.total)}</td>
            <td className="px-4 py-3">{o.status === "cancelled" ? "None" : PAYMENT_LABELS[o.payment.status]}</td>
            <td className="px-4 py-3">
              <OrderStatusBadge status={o.status} />
            </td>
          </tr>
        ))}
      </TableShell>
      <PaginationBar pagination={list.data?.pagination} onPage={setPage} disabled={list.loading} />
    </>
  );
}
