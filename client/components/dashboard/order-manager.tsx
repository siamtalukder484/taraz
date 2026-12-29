"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { PAYMENT_LABELS, STATUS_LABELS, formatDateTime } from "@/lib/orders";
import { useApiQuery } from "@/lib/use-api";
import type { AdminOrder, OrderStatus } from "@/lib/types";
import { AddressLines, OrderItems } from "@/components/order-details";
import OrderStatusBadge from "@/components/order-status";
import { PageHeader, Select, primaryButton } from "./controls";

// What else happens, shown before saving.
const EFFECTS: Partial<Record<OrderStatus, string>> = {
  delivered: "Marks the order as paid in cash.",
  cancelled: "Puts the items back in stock and tells the customer. This can't be undone.",
  returned: "Doesn't change the stock. Check the items, then add them on the Stock page.",
  refunded: "Only records it. Send the money back to the customer yourself.",
};

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// key it by status: the suggested next status starts again after each change.
function StatusForm({ order, onDone }: { order: AdminOrder; onDone: (error: string) => void }) {
  const [next, setNext] = useState<OrderStatus>(order.nextStatuses[0]);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    let error = "";
    try {
      await api(`/orders/${order._id}/status`, { method: "PATCH", json: { status: next } });
    } catch (err) {
      error = err instanceof ApiError ? err.message : "Could not update the order";
    }
    setBusy(false);
    onDone(error);
  };

  return (
    <form onSubmit={save} className="space-y-3">
      <Select
        aria-label="New status"
        value={next}
        onChange={(value) => setNext(value as OrderStatus)}
        options={order.nextStatuses.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
        className="w-full"
      />
      {EFFECTS[next] && <p className="text-xs text-muted">{EFFECTS[next]}</p>}
      <button type="submit" disabled={busy} className={`w-full ${primaryButton}`}>
        {busy ? "Saving…" : `Mark as ${STATUS_LABELS[next].toLowerCase()}`}
      </button>
    </form>
  );
}

export default function OrderManager() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApiQuery<{ order: AdminOrder }>(`/orders/${id}`);
  const [problem, setProblem] = useState("");
  const order = data?.order;

  return (
    <>
      <Link href="/dashboard/orders" className="text-sm text-muted hover:text-foreground">
        ← Orders
      </Link>
      {error && <p className="mt-6 text-sm text-danger">{error}</p>}
      {!order && !error && <p className="mt-6 text-sm text-muted">Loading…</p>}
      {order && (
        <>
          <div className="mt-2">
            <PageHeader
              title={order.orderNumber}
              subtitle={`Placed ${formatDateTime(order.createdAt)}`}
              action={<OrderStatusBadge status={order.status} />}
            />
          </div>
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Box title="Items">
                <OrderItems order={order} />
              </Box>
            </div>
            <div className="space-y-6">
              <Box title="Update status">
                {problem && (
                  <p role="alert" className="mb-3 text-sm text-danger">
                    {problem}
                  </p>
                )}
                {order.nextStatuses.length ? (
                  <StatusForm
                    key={order.status}
                    order={order}
                    onDone={(message) => {
                      setProblem(message);
                      reload();
                    }}
                  />
                ) : (
                  <p className="text-sm text-muted">This order is finished.</p>
                )}
              </Box>
              <Box title="Deliver to">
                <AddressLines address={order.address} />
                {order.note && <p className="mt-3 border-t border-line pt-3 text-sm">Note: {order.note}</p>}
              </Box>
              <Box title="Customer">
                <p className="text-sm">{order.customer?.name ?? "Deleted account"}</p>
                {order.customer && <p className="text-sm text-muted">{order.customer.email}</p>}
                <p className="mt-3 text-sm">
                  Cash on delivery: {order.status === "cancelled" ? "nothing to pay" : PAYMENT_LABELS[order.payment.status].toLowerCase()}
                </p>
              </Box>
              <Box title="History">
                <ol className="space-y-2 text-sm">
                  {[...order.history].reverse().map((step, i) => (
                    <li key={i}>
                      {STATUS_LABELS[step.status]}
                      <span className="block text-xs text-muted">
                        {formatDateTime(step.at)}
                        {step.by && `, by ${step.by.name}`}
                      </span>
                    </li>
                  ))}
                </ol>
              </Box>
            </div>
          </div>
        </>
      )}
    </>
  );
}
