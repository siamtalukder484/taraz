"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApiQuery } from "@/lib/use-api";
import type { Product } from "@/lib/types";
import ProductForm from "@/components/dashboard/product-form";
import ProductStock from "@/components/dashboard/product-stock";
import { PageHeader, StatusBadge } from "@/components/dashboard/controls";

export default function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useApiQuery<{ product: Product }>(`/products/${id}`);
  const product = data?.product;

  return (
    <>
      <Link href="/dashboard/products" className="text-sm text-muted hover:text-foreground">
        ← Products
      </Link>
      {error && <p className="mt-6 text-sm text-danger">{error}</p>}
      {!product && !error && <p className="mt-6 text-sm text-muted">Loading…</p>}
      {product && (
        <>
          <div className="mt-2">
            <PageHeader title={product.name} action={<StatusBadge active={product.isActive} />} />
            <p className="mt-1 text-xs text-muted">/{product.slug}</p>
          </div>
          <ProductStock productId={product._id} />
          {/* key: a fresh form if the product changes */}
          <ProductForm key={product._id + product.updatedAt} product={product} />
        </>
      )}
    </>
  );
}
