"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/orders";
import { useApiQuery } from "@/lib/use-api";
import type { Order, Pagination } from "@/lib/types";
import { PaginationBar } from "@/components/dashboard/controls";
import OrderStatusBadge from "@/components/order-status";

export default function OrderList() {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApiQuery<{ orders: Order[]; pagination: Pagination }>(
    `/orders/my-orders?page=${page}&limit=10`
  );

  if (error) return <p className="mt-8 text-danger">{error}</p>;
  if (!data) return <p role="status" className="mt-8 text-muted">Loading…</p>;
  if (!data.orders.length) {
    return (
      <p className="mt-8">
        You haven&apos;t ordered anything yet.{" "}
        <Link href="/products" className="font-medium text-brand underline">
          See all products
        </Link>
      </p>
    );
  }

  return (
    <>
      <ul className="mt-6 border-t border-line">
        {data.orders.map((order) => (
          <li key={order._id} className="border-b border-line">
            <Link href={`/account/orders/${order._id}`} className="group flex items-start justify-between gap-4 py-5">
              <span className="min-w-0">
                <span className="font-medium group-hover:text-brand group-hover:underline">{order.orderNumber}</span>
                <span className="block text-sm text-muted">{formatDateTime(order.createdAt)}</span>
                <span className="mt-1 line-clamp-2 text-sm">{order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</span>
              </span>
              <span className="shrink-0 text-right">
                <OrderStatusBadge status={order.status} />
                <span className="mt-2 block font-display text-xl leading-none font-bold font-stretch-75%">{formatPrice(order.total)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <PaginationBar pagination={data.pagination} onPage={setPage} disabled={loading} />
    </>
  );
}
