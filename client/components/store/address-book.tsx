"use client";

import { useId, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Address, Shipping } from "@/lib/types";
import { AddressLines } from "@/components/order-details";
import AddressForm from "./address-form";

// The saved addresses with add, edit and delete. With `onSelect` they are also a
// choice, for checkout.
export default function AddressBook({
  addresses,
  shipping,
  selected,
  onSelect,
  onChanged,
}: {
  addresses: Address[];
  shipping: Shipping;
  selected?: string;
  onSelect?: (id: string) => void;
  onChanged: () => void;
}) {
  const id = useId();
  const [editing, setEditing] = useState<string | null>(null); // an address id, or "new"
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");

  const change = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
      setDeleting("");
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not change the address");
    }
  };

  const saved = (address: Address) => {
    setEditing(null);
    onSelect?.(address._id);
    onChanged();
  };

  if (!addresses.length) return <AddressForm address={null} shipping={shipping} onSaved={saved} />;

  const link = "text-muted underline hover:text-foreground";
  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <ul className="space-y-3">
        {addresses.map((address) =>
          editing === address._id ? (
            <li key={address._id}>
              <AddressForm address={address} shipping={shipping} onSaved={saved} onCancel={() => setEditing(null)} />
            </li>
          ) : (
            <li
              key={address._id}
              className={`rounded-md border bg-surface p-4 ${address._id === selected ? "border-brand ring-1 ring-brand" : "border-line"}`}
            >
              <div className="flex gap-3">
                {onSelect && (
                  <input
                    type="radio"
                    name={id}
                    id={`${id}-${address._id}`}
                    checked={address._id === selected}
                    onChange={() => onSelect(address._id)}
                    className="mt-1 h-4 w-4 accent-brand"
                    aria-label={`Deliver to ${address.name}, ${address.fullAddress}, ${address.district}`}
                  />
                )}
                <label htmlFor={onSelect ? `${id}-${address._id}` : undefined} className={`flex-1 ${onSelect ? "cursor-pointer" : ""}`}>
                  <AddressLines address={address} />
                </label>
              </div>
              <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm ${onSelect ? "pl-7" : ""}`}>
                {deleting === address._id ? (
                  <>
                    <span>Delete this address?</span>
                    <button
                      type="button"
                      onClick={() => change(() => api(`/addresses/${address._id}`, { method: "DELETE" }))}
                      className="font-medium text-danger underline"
                    >
                      Delete
                    </button>
                    <button type="button" onClick={() => setDeleting("")} className={link}>
                      Keep
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setEditing(address._id)} className={link}>
                      Edit
                    </button>
                    <button type="button" onClick={() => setDeleting(address._id)} className={link}>
                      Delete
                    </button>
                    {address.isDefault ? (
                      <span className="text-muted">Used by default</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => change(() => api(`/addresses/${address._id}`, { method: "PATCH", json: { isDefault: true } }))}
                        className={link}
                      >
                        Use by default
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          )
        )}
      </ul>
      {editing === "new" ? (
        <AddressForm address={null} shipping={shipping} onSaved={saved} onCancel={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="text-sm font-medium text-brand underline">
          Add another address
        </button>
      )}
    </div>
  );
}
