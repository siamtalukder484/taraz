"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import { optionsOf } from "@/lib/orders";
import { useApiQuery } from "@/lib/use-api";
import { useForm } from "@/lib/use-form";
import { useOnHide } from "@/lib/use-on-hide";
import type { Address, Order, Shipping } from "@/lib/types";
import AddressBook from "@/components/store/address-book";

const heading = "font-display text-2xl font-bold font-stretch-110%";

// crypto.randomUUID only exists on https and localhost; this works everywhere.
const newCheckoutId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

export default function CheckoutView() {
  const router = useRouter();
  const { cart, loading, error: cartError, reload } = useCart();
  const addressQuery = useApiQuery<{ addresses: Address[] }>("/addresses");
  const shippingQuery = useApiQuery<{ shipping: Shipping }>("/shipping");
  const { submitting, error, run } = useForm();
  const [chosen, setChosen] = useState("");
  const [note, setNote] = useState("");
  const [placed, setPlaced] = useState(false);
  useOnHide(() => setPlaced(false)); // ready for the next order
  // The same for every attempt at this order, so trying again can't order twice.
  const checkoutId = useRef<string | null>(null);

  const addresses = addressQuery.data?.addresses;
  const shipping = shippingQuery.data?.shipping;
  const loadError = cartError || addressQuery.error || shippingQuery.error;

  if (loadError) {
    return (
      <div className="mt-8">
        <p className="text-danger">{loadError}</p>
        <button
          onClick={() => {
            reload();
            addressQuery.reload();
            shippingQuery.reload();
          }}
          className="mt-4 rounded-md bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark"
        >
          Try again
        </button>
      </div>
    );
  }
  if (!cart || !addresses || !shipping || placed) {
    return (
      <p role="status" className="mt-8 text-muted">
        {placed ? "Order placed. Opening it now…" : "Loading…"}
      </p>
    );
  }
  if (!cart.items.length) {
    return (
      <p className="mt-8">
        Your cart is empty.{" "}
        <Link href="/products" className="font-medium text-brand underline">
          See all products
        </Link>
      </p>
    );
  }

  // The chosen address, or the default one (first in the list).
  const address = addresses.find((a) => a._id === chosen) ?? addresses[0];
  const delivery = address && shipping.districts.find((d) => d.name === address.district)?.charge;
  const total = delivery === undefined ? null : Math.round((cart.subtotal + delivery) * 100) / 100;
  const blocked = cart.items.some((item) => !item.available || item.quantity > item.maxQuantity);

  const placeOrder = () =>
    run(async () => {
      if (!address || total === null) return;
      checkoutId.current ??= newCheckoutId();
      try {
        const { data } = await api<{ order: Order }>("/orders/checkout", {
          method: "POST",
          json: { addressId: address._id, note, checkoutId: checkoutId.current, expectedTotal: total },
        });
        checkoutId.current = null;
        setPlaced(true);
        setNote("");
        reload();
        router.replace(`/account/orders/${data.order._id}?placed=1`);
      } catch (err) {
        // A price or the stock changed: show the cart as it is now.
        if (err instanceof ApiError && err.status === 409) reload();
        throw err;
      }
    });

  return (
    <div className="mt-8 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-10">
        <section>
          <h2 className={heading}>Deliver to</h2>
          <div className="mt-4">
            <AddressBook
              addresses={addresses}
              shipping={shipping}
              selected={address?._id}
              onSelect={setChosen}
              onChanged={addressQuery.reload}
            />
          </div>
        </section>
        <section>
          <h2 className={heading}>Payment</h2>
          <p className="mt-3">Cash on delivery. Pay the full amount when your parcel arrives.</p>
        </section>
        <section>
          <label htmlFor="order-note" className={heading}>
            Note for delivery
          </label>
          <textarea
            id="order-note"
            rows={2}
            maxLength={500}
            placeholder="Optional, e.g. call before coming"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-3 block w-full rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
        </section>
      </div>

      <section aria-label="Your order" className="bg-rail p-5 text-white lg:sticky lg:top-6">
        <ul className="space-y-3 text-sm">
          {cart.items.map((item) => (
            <li key={item._id} className="flex justify-between gap-4">
              <span className="min-w-0">
                {item.quantity} × {item.product?.name ?? "Deleted product"}
                {optionsOf(item) && <span className="block text-white/75">{optionsOf(item)}</span>}
                {!item.available && <span className="block text-ticket">Not available</span>}
                {item.available && item.quantity > item.maxQuantity && (
                  <span className="block text-ticket">Only {item.maxQuantity} left</span>
                )}
              </span>
              <span className="tabular-nums">{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-1.5 border-t border-white/25 pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{address ? `Delivery to ${address.district}` : "Delivery"}</dt>
            <dd className="tabular-nums">{delivery === undefined ? "Add an address" : formatPrice(delivery)}</dd>
          </div>
        </dl>
        <p className="mt-5 text-sm">{total === null ? "Total before delivery" : "Total to pay on delivery"}</p>
        <p
          role="status"
          className="mt-2 inline-block rounded-xs bg-stage px-4 pt-2.5 pb-0.5 font-display text-5xl leading-none font-bold text-ink font-stretch-75%"
        >
          {formatPrice(total ?? cart.subtotal)}
        </p>
        {error && (
          <p role="alert" className="mt-4 bg-stage px-3 py-2 text-sm font-medium text-[#b42318]">
            {error}
          </p>
        )}
        {blocked ? (
          <p className="mt-5 text-sm">
            Some items can&apos;t be ordered as they are.{" "}
            <Link href="/cart" className="font-medium underline">
              Change your cart
            </Link>
          </p>
        ) : (
          <button
            type="button"
            onClick={placeOrder}
            disabled={!address || submitting || loading || addressQuery.loading}
            className="mt-5 w-full rounded-md bg-ticket px-6 py-3.5 font-semibold text-ink hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Placing order…" : address ? "Place order" : "Add an address to order"}
          </button>
        )}
        <Link href="/cart" className="mt-4 block text-center text-sm underline">
          Back to cart
        </Link>
      </section>
    </div>
  );
}
