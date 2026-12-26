import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import ProductList from "@/components/dashboard/product-list";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <StaffGuard>
      <ProductList />
    </StaffGuard>
  );
}
