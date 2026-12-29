"use client";

import { useApiQuery } from "@/lib/use-api";
import type { Address, Shipping } from "@/lib/types";
import AddressBook from "@/components/store/address-book";

export default function MyAddresses() {
  const addresses = useApiQuery<{ addresses: Address[] }>("/addresses");
  const shipping = useApiQuery<{ shipping: Shipping }>("/shipping");
  const error = addresses.error || shipping.error;

  if (error) return <p className="mt-8 text-danger">{error}</p>;
  if (!addresses.data || !shipping.data) return <p role="status" className="mt-8 text-muted">Loading…</p>;
  return (
    <div className="mt-6">
      <AddressBook addresses={addresses.data.addresses} shipping={shipping.data.shipping} onChanged={addresses.reload} />
    </div>
  );
}
