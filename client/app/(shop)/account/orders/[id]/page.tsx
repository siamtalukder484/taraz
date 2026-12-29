import type { Metadata } from "next";
import { Suspense } from "react";
import RequireLogin from "@/components/store/require-login";
import OrderView from "./order-view";

export const metadata: Metadata = { title: "Order" };

// The id is only known at request time, so the part that reads it sits in Suspense.
export default function OrderPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-10">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <RequireLogin>
          <OrderView />
        </RequireLogin>
      </Suspense>
    </div>
  );
}
