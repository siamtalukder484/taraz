"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import type { Address, Shipping } from "@/lib/types";
import { Alert, Field } from "@/components/ui";

const control =
  "mt-1.5 block w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 aria-invalid:border-danger";

export default function AddressForm({
  address,
  shipping,
  onSaved,
  onCancel,
}: {
  address: Address | null;
  shipping: Shipping;
  onSaved: (address: Address) => void;
  onCancel?: () => void;
}) {
  const { user } = useAuth();
  const { submitting, error, fieldErrors, run } = useForm();
  const [form, setForm] = useState({
    name: address?.name ?? user?.name ?? "",
    phone: address?.phone ?? "",
    fullAddress: address?.fullAddress ?? "",
    district: address?.district ?? "",
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api<{ address: Address }>(address ? `/addresses/${address._id}` : "/addresses", {
        method: address ? "PATCH" : "POST",
        json: form,
      });
      onSaved(data.address);
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-md border border-line bg-surface p-5">
      <Alert kind="error">{Object.keys(fieldErrors).length ? "" : error}</Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Receiver's name" autoComplete="name" required value={form.name} onChange={set("name")} error={fieldErrors.name} />
        <Field
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          placeholder="01712345678"
          required
          value={form.phone}
          onChange={set("phone")}
          error={fieldErrors.phone}
        />
      </div>
      <label className="block">
        <span className="text-sm font-medium">District</span>
        <select value={form.district} onChange={set("district")} aria-invalid={Boolean(fieldErrors.district)} className={control}>
          <option value="">Choose a district</option>
          {shipping.districts.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
        {fieldErrors.district ? (
          <span className="mt-1 block text-xs text-danger">{fieldErrors.district}</span>
        ) : (
          <span className="mt-1 block text-xs text-muted">
            Delivery is {formatPrice(shipping.insideDhaka)} in Dhaka and {formatPrice(shipping.outsideDhaka)} everywhere else.
          </span>
        )}
      </label>
      <label className="block">
        <span className="text-sm font-medium">Address</span>
        <textarea
          rows={3}
          autoComplete="street-address"
          placeholder="House, road, area, and upazila or thana"
          value={form.fullAddress}
          onChange={set("fullAddress")}
          aria-invalid={Boolean(fieldErrors.fullAddress)}
          className={control}
        />
        {fieldErrors.fullAddress && <span className="mt-1 block text-xs text-danger">{fieldErrors.fullAddress}</span>}
      </label>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? "Saving…" : "Save address"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-2 text-sm text-muted underline">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
