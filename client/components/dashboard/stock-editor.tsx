"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { LOW_STOCK, variantName } from "@/lib/stock";
import { useForm } from "@/lib/use-form";
import type { StockItem } from "@/lib/types";
import { Alert } from "@/components/ui";
import { controlClass, primaryButton } from "./controls";

// One number per size and color. Give it a `key` that changes with `item`, so it
// starts again from the saved numbers.
export default function StockEditor({ item, onSaved }: { item: StockItem; onSaved: (item: StockItem) => void }) {
  const { submitting, error, run } = useForm();
  const [values, setValues] = useState(() => item.variants.map((v) => String(v.stock)));
  const invalid = values.map((v) => !/^\d{1,6}$/.test(v.trim()));

  // Only what was edited is sent, so other numbers that changed meanwhile stay.
  const changed = item.variants
    .map(({ size, color, stock }, i) => ({ size, color, before: stock, stock: Number(values[i]) }))
    .filter((v) => v.stock !== v.before);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api<{ item: StockItem }>(`/inventory/${item.product._id}`, {
        method: "PATCH",
        json: { variants: changed.map(({ size, color, stock }) => ({ size, color, stock })) },
      });
      onSaved(data.item);
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Alert kind="error">{error}</Alert>
      <ul className="max-h-96 divide-y divide-line overflow-y-auto pr-1">
        {item.variants.map((variant, i) => {
          const name = variantName(variant) || "In stock";
          const count = Number(values[i]);
          return (
            <li key={`${variant.color}|${variant.size}`} className="py-2">
              <label className="flex items-center justify-between gap-4 text-sm">
                <span className="font-medium">{name}</span>
                <span className="flex items-center gap-3">
                  <span className={count === 0 ? "text-danger" : "text-muted"}>
                    {invalid[i] ? "" : count === 0 ? "Out of stock" : count <= LOW_STOCK ? "Low" : ""}
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    value={values[i]}
                    aria-invalid={invalid[i]}
                    onChange={(e) => setValues((all) => all.map((v, j) => (j === i ? e.target.value : v)))}
                    className={`w-24 text-right tabular-nums aria-invalid:border-danger ${controlClass}`}
                  />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {invalid.some(Boolean) && <p className="mt-2 text-xs text-danger">Use whole numbers from 0 to 999999.</p>}
      <button
        type="submit"
        disabled={submitting || !changed.length || invalid.some(Boolean)}
        className={`mt-4 ${primaryButton}`}
      >
        {submitting ? "Saving…" : "Save stock"}
      </button>
    </form>
  );
}
