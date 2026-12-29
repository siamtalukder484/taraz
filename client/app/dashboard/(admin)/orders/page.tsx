import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import OrdersList from "@/components/dashboard/orders-list";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <StaffGuard adminOnly>
      <OrdersList />
    </StaffGuard>
  );
}
