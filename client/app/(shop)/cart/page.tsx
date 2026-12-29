import type { Metadata } from "next";
import CartView from "./cart-view";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10">
      <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110% sm:text-5xl">Your cart</h1>
      <CartView />
    </div>
  );
}
