import type { Metadata } from "next";
import RequireLogin from "@/components/store/require-login";
import MyAddresses from "./my-addresses";

export const metadata: Metadata = { title: "My addresses" };

export default function MyAddressesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-10">
      <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110%">My addresses</h1>
      <RequireLogin>
        <MyAddresses />
      </RequireLogin>
    </div>
  );
}
