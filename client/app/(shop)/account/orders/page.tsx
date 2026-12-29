import type { Metadata } from "next";
import RequireLogin from "@/components/store/require-login";
import OrderList from "./order-list";

export const metadata: Metadata = { title: "My orders" };

export default function MyOrdersPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-10">
      <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110%">My orders</h1>
      <RequireLogin>
        <OrderList />
      </RequireLogin>
    </div>
  );
}
