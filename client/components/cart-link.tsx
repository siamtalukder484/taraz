"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export default function CartLink() {
  const { cart } = useCart();
  const count = cart?.itemCount ?? 0;
  return (
    <Link
      href="/cart"
      aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className="flex items-center gap-1.5 text-sm font-medium hover:text-brand"
    >
      Cart
      {count > 0 && (
        <span className="min-w-6 rounded-xs bg-ticket px-1.5 pt-0.5 text-center font-display text-base leading-tight font-bold text-ink font-stretch-75%">
          {count}
        </span>
      )}
    </Link>
  );
}
