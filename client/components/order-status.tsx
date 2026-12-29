import { STATUS_LABELS, STATUS_TONES } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";

export type BadgeTone = "waiting" | "active" | "done" | "ended";

const TONES: Record<BadgeTone, string> = {
  waiting: "bg-ticket text-ink",
  active: "bg-brand/15 text-foreground",
  done: "bg-ok/15 text-ok",
  ended: "bg-foreground/5 text-muted",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-xs px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[STATUS_TONES[status]]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
