import type { Metadata } from "next";
import { Suspense } from "react";
import StaffGuard from "@/components/dashboard/staff-guard";
import OrderManager from "@/components/dashboard/order-manager";

export const metadata: Metadata = { title: "Order" };

// The id is only known at request time, so the part that reads it sits in Suspense.
export default function OrderPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <StaffGuard adminOnly>
        <OrderManager />
      </StaffGuard>
    </Suspense>
  );
}
