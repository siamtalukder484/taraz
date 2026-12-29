"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { useCart } from "@/lib/cart-context";
import { LOW_STOCK, variantName } from "@/lib/stock";
import type { Product } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useOnHide } from "@/lib/use-on-hide";
import QuantitySelect from "./quantity-select";

function Options({
  title,
  values,
  soldOut,
  selected,
  onSelect,
  error,
}: {
  title: string;
  values: string[];
  soldOut: (value: string) => boolean;
  selected: string;
  onSelect: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  if (!values.length) return null;
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="text-sm text-muted">{title}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((value) => (
          <label
            key={value}
            className="cursor-pointer rounded-xs border border-line bg-surface px-3.5 py-2 text-sm font-medium hover:border-brand has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:text-muted has-disabled:line-through has-disabled:hover:border-line"
          >
            <input
              type="radio"
              name={id}
              value={value}
              checked={value === selected}
              disabled={soldOut(value)}
              onChange={() => onSelect(value)}
              className="sr-only"
            />
            {value}
            {soldOut(value) && <span className="sr-only"> (out of stock)</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

// A single option needs no choosing.
const only = (values: string[]) => (values.length === 1 ? values[0] : "");

export default function AddToCart({ product }: { product: Pick<Product, "_id" | "sizes" | "colors" | "variants"> }) {
  const router = useRouter();
  const { addItem, loading } = useCart();
  const { submitting, error, notice, setNotice, fieldErrors, run } = useForm();
  const [size, setSize] = useState(() => only(product.sizes));
  const [color, setColor] = useState(() => only(product.colors));
  const [quantity, setQuantity] = useState(1);
  const [missing, setMissing] = useState({ size: "", color: "" });
  useOnHide(() => setNotice(""));

  const { variants } = product;
  const inStock = variants.some((v) => v.available > 0);
  // The chosen size and color, once both are chosen.
  const variant = variants.find((v) => v.size === size && v.color === color);
  const max = variant ? variant.available : Math.max(...variants.map((v) => v.available));
  const wanted = Math.min(quantity, Math.max(max, 1));

  // A new choice makes the last message out of date.
  const choose = (key: "size" | "color", set: (value: string) => void) => (value: string) => {
    set(value);
    setMissing((m) => ({ ...m, [key]: "" }));
    setNotice("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problems = {
      size: product.sizes.length && !size ? "Choose a size" : "",
      color: product.colors.length && !color ? "Choose a color" : "",
    };
    setMissing(problems);
    if (problems.size || problems.color) {
      setNotice("");
      return;
    }
    run(async () => {
      await addItem({ productId: product._id, size, color, quantity: wanted }).catch((err) => {
        // Someone else bought it first: show what is left now.
        if (err instanceof ApiError && err.status === 409) router.refresh();
        throw err;
      });
      setQuantity(1);
      setNotice(wanted === 1 ? "Added to your cart." : `Added ${wanted} to your cart.`);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Options
        title="Color"
        values={product.colors}
        soldOut={(value) => !variants.some((v) => v.color === value && v.available > 0)}
        selected={color}
        onSelect={choose("color", setColor)}
        error={missing.color || fieldErrors.color}
      />
      <Options
        title="Size"
        values={product.sizes}
        soldOut={(value) => !variants.some((v) => v.size === value && v.available > 0)}
        selected={size}
        onSelect={choose("size", setSize)}
        error={missing.size || fieldErrors.size}
      />
      <div>
        {variant && inStock && variant.available <= LOW_STOCK && (
          <p className="mb-3 text-sm font-medium">
            {variant.available === 0 ? `${variantName(variant)} is out of stock. Try another choice.` : `Only ${variant.available} left`}
          </p>
        )}
        <div className="flex gap-3">
          <QuantitySelect label="Quantity" max={max} disabled={max === 0} value={wanted} onChange={setQuantity} />
          <button
            type="submit"
            disabled={submitting || loading || max === 0}
            className="flex-1 rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-72"
          >
            {max === 0 ? "Out of stock" : submitting ? "Adding…" : "Add to cart"}
          </button>
        </div>
        <p role="status" className="mt-3 min-h-6 text-sm">
          {notice && (
            <>
              <span className="text-ok">{notice}</span>{" "}
              <Link href="/cart" className="font-medium text-brand underline">
                View cart
              </Link>
            </>
          )}
          {error && <span className="text-danger">{error}</span>}
        </p>
      </div>
    </form>
  );
}
