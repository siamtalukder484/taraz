import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import StockList from "@/components/dashboard/stock-list";

export const metadata: Metadata = { title: "Stock" };

export default function StockPage() {
  return (
    <StaffGuard>
      <StockList />
    </StaffGuard>
  );
}
