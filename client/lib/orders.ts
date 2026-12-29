import type { BadgeTone } from "@/components/order-status";
import type { OrderStatus } from "./types";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
  refunded: "Refunded",
};

export const STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  pending: "waiting",
  confirmed: "waiting",
  processing: "active",
  packed: "active",
  shipped: "active",
  out_for_delivery: "active",
  delivered: "done",
  cancelled: "ended",
  returned: "ended",
  refunded: "ended",
};

export const PAYMENT_LABELS = { unpaid: "To pay on delivery", paid: "Paid", refunded: "Refunded" };

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export const optionsOf = ({ color, size }: { color: string; size: string }) => [color, size].filter(Boolean).join(", ");
