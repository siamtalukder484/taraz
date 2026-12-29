import type { Metadata } from "next";
import RequireLogin from "@/components/store/require-login";
import CheckoutView from "./checkout-view";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10">
      <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110% sm:text-5xl">Checkout</h1>
      <RequireLogin>
        <CheckoutView />
      </RequireLogin>
    </div>
  );
}
