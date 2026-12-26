import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import Link from "next/link";
import ProductForm from "@/components/dashboard/product-form";
import { PageHeader } from "@/components/dashboard/controls";

export const metadata: Metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <StaffGuard>
      <Link href="/dashboard/products" className="text-sm text-muted hover:text-foreground">
        ← Products
      </Link>
      <div className="mt-2">
        <PageHeader title="New product" />
      </div>
      <ProductForm />
    </StaffGuard>
  );
}
