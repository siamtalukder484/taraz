"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import { useOnHide } from "@/lib/use-on-hide";
import type { CartItem } from "@/lib/types";
import QuantitySelect from "@/components/store/quantity-select";

function Line({
  item,
  busy,
  onQuantity,
  onRemove,
}: {
  item: CartItem;
  busy: boolean;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { product, available } = item;
  const name = product?.name ?? "Deleted product";
  const options = [item.color, item.size].filter(Boolean).join(", ");
  return (
    <li className={`flex gap-4 border-b border-line py-5 transition-opacity sm:gap-6 ${busy ? "opacity-50" : ""}`}>
      <div className="relative h-24 w-24 shrink-0 border-b-4 border-rail bg-stage sm:h-32 sm:w-32">
        {product?.image && <Image src={product.image.url} alt="" fill sizes="128px" className="object-contain p-1.5" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2 className="font-medium">
            {product && (available || item.outOfStock) ? (
              <Link href={`/products/${product.slug}`} className="hover:text-brand hover:underline">
                {name}
              </Link>
            ) : (
              name
            )}
          </h2>
          {options && <p className="mt-0.5 text-sm text-muted">{options}</p>}
          {available && product && item.quantity > 1 && (
            <p className="mt-0.5 text-sm text-muted">{formatPrice(product.price)} each</p>
          )}
          {!available && (
            <p className="mt-1 text-sm text-danger">
              {item.outOfStock ? "Out of stock right now." : "No longer available."} It isn&apos;t counted in your total.
            </p>
          )}
          {available && item.quantity > item.maxQuantity && (
            <p className="mt-1 text-sm text-danger">Only {item.maxQuantity} left. Choose a lower quantity.</p>
          )}
        </div>
        <div className="flex shrink-0 items-start justify-between gap-6">
          <div className="flex flex-col items-start gap-2">
            {available && (
              <QuantitySelect label={`Quantity of ${name}`} value={item.quantity} max={item.maxQuantity} onChange={onQuantity} disabled={busy} />
            )}
            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              aria-label={`Remove ${name}`}
              className="text-sm text-muted underline hover:text-danger"
            >
              Remove
            </button>
          </div>
          {available && (
            <p className="min-w-20 pt-1.5 text-right font-display text-2xl leading-none font-bold font-stretch-75%">
              {formatPrice(item.lineTotal)}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export default function CartView() {
  const { user } = useAuth();
  const { cart, loading, error, reload, setQuantity, removeItem, clear } = useCart();
  // The line being changed, or "all" while emptying the cart.
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [confirming, setConfirming] = useState(false);
  useOnHide(() => {
    setProblem("");
    setConfirming(false);
  });

  const run = async (id: string, action: () => Promise<void>) => {
    setBusy(id);
    setProblem("");
    try {
      await action();
    } catch (err) {
      setProblem(err instanceof ApiError ? err.message : "Could not change your cart");
      // Another tab may have changed the cart; show what the server has now.
      reload();
    } finally {
      setBusy("");
    }
  };

  if (!cart) {
    if (loading) return <p role="status" className="mt-8 text-muted">Loading your cart…</p>;
    return (
      <div className="mt-8">
        <p className="text-danger">{error}</p>
        <button onClick={reload} className="mt-4 rounded-md bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark">
          Try again
        </button>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="mt-8 border-b-8 border-rail bg-stage px-6 py-20 text-center text-ink">
        <p className="text-lg">Your cart is empty.</p>
        <Link href="/products" className="mt-6 inline-block rounded-md bg-rail px-6 py-3 font-medium text-white hover:bg-ink">
          See all products
        </Link>
      </div>
    );
  }

  const blocked = cart.items.some((item) => !item.available || item.quantity > item.maxQuantity);

  return (
    <div className="mt-6 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        {problem && (
          <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {problem}
          </p>
        )}
        <ul className="border-t border-line">
          {cart.items.map((item) => (
            <Line
              key={item._id}
              item={item}
              busy={busy === item._id || busy === "all"}
              onQuantity={(quantity) => run(item._id, () => setQuantity(item._id, quantity))}
              onRemove={() => run(item._id, () => removeItem(item._id))}
            />
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link href="/products" className="font-medium text-brand underline">
            Continue shopping
          </Link>
          {confirming ? (
            <span className="flex items-center gap-4">
              Remove everything?
              <button
                type="button"
                onClick={() => run("all", clear).then(() => setConfirming(false))}
                disabled={busy === "all"}
                className="font-medium text-danger underline"
              >
                Empty cart
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="text-muted underline">
                Keep items
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="text-muted underline hover:text-danger">
              Empty cart
            </button>
          )}
        </div>
      </div>

      <section aria-label="Total" className="bg-rail p-5 text-white lg:sticky lg:top-6">
        <p>
          Subtotal, {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
        </p>
        <p
          role="status"
          className="mt-3 inline-block rounded-xs bg-stage px-4 pt-2.5 pb-0.5 font-display text-5xl leading-none font-bold text-ink font-stretch-75%"
        >
          {formatPrice(cart.subtotal)}
        </p>
        <p className="mt-3 text-sm text-white/85">Delivery is added at checkout.</p>
        {blocked ? (
          <p className="mt-5 text-sm">Remove or change the items marked in your cart to check out.</p>
        ) : (
          <Link
            href="/checkout"
            className="mt-5 block rounded-md bg-ticket px-6 py-3.5 text-center font-semibold text-ink hover:brightness-95"
          >
            Check out
          </Link>
        )}
        {!user && (
          <p className="mt-3 text-sm text-white/85">
            <Link href="/login?next=/cart" className="font-medium text-white underline">
              Log in
            </Link>{" "}
            to see this cart on your other devices.
          </p>
        )}
      </section>
    </div>
  );
}
