"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { PAYMENT_LABELS, STATUS_LABELS, formatDateTime } from "@/lib/orders";
import { useApiQuery } from "@/lib/use-api";
import type { Order } from "@/lib/types";
import { AddressLines, OrderItems } from "@/components/order-details";
import OrderStatusBadge from "@/components/order-status";

const heading = "font-display text-xl font-bold font-stretch-110%";

export default function OrderView() {
  const { id } = useParams<{ id: string }>();
  const justPlaced = useSearchParams().get("placed") === "1";
  const { data, error, reload } = useApiQuery<{ order: Order }>(`/orders/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const order = data?.order;

  const cancel = async () => {
    setBusy(true);
    setCancelError("");
    try {
      await api(`/orders/${id}/cancel`, { method: "PATCH" });
    } catch (err) {
      setCancelError(err instanceof ApiError ? err.message : "Could not cancel the order");
    } finally {
      setBusy(false);
      setConfirming(false);
      reload();
    }
  };

  if (error) {
    return (
      <p>
        <span className="text-danger">{error}.</span>{" "}
        <Link href="/account/orders" className="font-medium text-brand underline">
          See my orders
        </Link>
      </p>
    );
  }
  if (!order) return <p role="status" className="text-muted">Loading…</p>;

  const cancelled = order.status === "cancelled";
  // An admin opening their own link gets the staff version, which has no canCancel.
  return (
    <div className="space-y-10">
      <header>
        <Link href="/account/orders" className="text-sm text-muted hover:underline">
          My orders
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110%">
            {justPlaced && !cancelled ? "Thank you, we have your order" : `Order ${order.orderNumber}`}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-2 text-muted">
          {justPlaced && !cancelled && (
            <>
              Your order number is <strong className="font-medium text-foreground">{order.orderNumber}</strong>.{" "}
            </>
          )}
          Placed {formatDateTime(order.createdAt)}.
        </p>
      </header>

      <section>
        <h2 className={`${heading} mb-3`}>Items</h2>
        <OrderItems order={order} />
      </section>

      <div className="grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className={`${heading} mb-3`}>Deliver to</h2>
          <AddressLines address={order.address} />
          {order.note && <p className="mt-2 text-sm text-muted">Note: {order.note}</p>}
          <h2 className={`${heading} mt-8 mb-2`}>Payment</h2>
          <p className="text-sm">{cancelled ? "Nothing to pay" : PAYMENT_LABELS[order.payment.status]}</p>
        </section>
        <section>
          <h2 className={`${heading} mb-3`}>Progress</h2>
          <ol className="space-y-3 border-l-4 border-rail pl-4 text-sm">
            {[...order.history].reverse().map((step, i) => (
              <li key={i}>
                <span className={i === 0 ? "font-medium" : ""}>{STATUS_LABELS[step.status]}</span>
                <span className="block text-muted">{formatDateTime(step.at)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {cancelError && (
        <p role="alert" className="text-sm text-danger">
          {cancelError}
        </p>
      )}
      {order.canCancel &&
        (confirming ? (
          <p className="flex flex-wrap items-center gap-4 text-sm">
            Cancel this order?
            <button onClick={cancel} disabled={busy} className="font-medium text-danger underline disabled:opacity-60">
              {busy ? "Cancelling…" : "Cancel order"}
            </button>
            <button onClick={() => setConfirming(false)} className="text-muted underline">
              Keep order
            </button>
          </p>
        ) : (
          <button onClick={() => setConfirming(true)} className="text-sm text-muted underline hover:text-danger">
            Cancel order
          </button>
        ))}
    </div>
  );
}
