import type { Metadata } from "next";
import StaffGuard from "@/components/dashboard/staff-guard";
import CategoryManager from "@/components/dashboard/category-manager";

export const metadata: Metadata = { title: "Sub-categories" };

export default function SubCategoriesPage() {
  return (
    <StaffGuard>
      <CategoryManager level="sub" />
    </StaffGuard>
  );
}
