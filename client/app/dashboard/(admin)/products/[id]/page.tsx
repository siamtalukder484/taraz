import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import { Suspense } from "react";
import EditProduct from "./edit-product";

export const metadata: Metadata = { title: "Edit product" };

// The id is only known at request time, so the part that reads it sits in Suspense.
export default function EditProductPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <StaffGuard>
        <EditProduct />
      </StaffGuard>
    </Suspense>
  );
}
