import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import CategoryManager from "@/components/dashboard/category-manager";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <StaffGuard>
      <CategoryManager level="top" />
    </StaffGuard>
  );
}
