"use client";

import { useOptimistic, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SORT_OPTIONS, clearFilters, countFilters, toQuery, type BrowseParams } from "@/lib/browse";
import type { FilterOptions } from "@/lib/store-api";

const control = "rounded-md border border-line bg-surface px-3 py-2 text-sm";

// No up/down arrows: they hide the end of longer prices.
const priceInput =
  "w-full min-w-0 appearance-none rounded-md border border-line bg-surface px-2.5 py-2 text-sm [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

function Choices({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  if (!options.length) return null;
  return (
    <fieldset>
      <legend className="font-medium">{title}</legend>
      <div className="mt-2 max-h-64 space-y-0.5 overflow-y-auto">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm hover:text-brand">
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
              className="h-4 w-4 accent-brand"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Filters and sorting around the product grid. `children` is the grid, rendered on
// the server for the current URL; it dims while the next one loads.
export default function BrowseLayout({
  params,
  options,
  total,
  children,
}: {
  params: BrowseParams;
  options: FilterOptions;
  total: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  // Shows a ticked box at once, before the server has answered.
  const [current, setCurrent] = useOptimistic(params);
  const [open, setOpen] = useState(false);
  const active = countFilters(current);

  const apply = (next: BrowseParams) =>
    startTransition(() => {
      setCurrent(next);
      const query = toQuery(next).toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });

  // Changing a filter or the order goes back to page 1.
  const toggle = (key: "brand" | "size" | "color") => (value: string) => {
    const values = current[key];
    apply({ ...current, page: 1, [key]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value] });
  };

  return (
    <div className="mt-8 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-10">
      <div className="flex flex-wrap items-center justify-between gap-3 lg:col-start-2">
        <p role="status" className="text-sm text-muted">
          {total === 1 ? "1 product" : `${total} products`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="product-filters"
            className={`${control} font-medium lg:hidden`}
          >
            {active ? `Filters (${active})` : "Filters"}
          </button>
          <select
            aria-label="Sort products"
            value={current.sort}
            onChange={(e) => apply({ ...current, page: 1, sort: e.target.value })}
            className={control}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <aside
        id="product-filters"
        aria-label="Filters"
        className={`mt-4 space-y-7 rounded-md border border-line bg-surface p-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:block lg:border-0 lg:bg-transparent lg:p-0 ${open ? "" : "hidden"}`}
      >
        <form
          // key: refills the inputs when the prices in the URL change
          key={`${params.minPrice}-${params.maxPrice}`}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            apply({
              ...current,
              page: 1,
              minPrice: String(data.get("minPrice") ?? ""),
              maxPrice: String(data.get("maxPrice") ?? ""),
            });
          }}
        >
          <fieldset>
            <legend className="font-medium">Price</legend>
            <div className="mt-2 flex items-center gap-2">
              <input
                name="minPrice"
                type="number"
                min={0}
                step="any"
                aria-label="Lowest price"
                placeholder={String(options.price.min)}
                defaultValue={params.minPrice}
                className={priceInput}
              />
              <span className="text-sm text-muted">to</span>
              <input
                name="maxPrice"
                type="number"
                min={0}
                step="any"
                aria-label="Highest price"
                placeholder={String(options.price.max)}
                defaultValue={params.maxPrice}
                className={priceInput}
              />
            </div>
            <button type="submit" className={`mt-2 w-full font-medium hover:border-brand ${control}`}>
              Apply price
            </button>
          </fieldset>
        </form>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm hover:text-brand">
          <input
            type="checkbox"
            checked={current.inStock}
            onChange={(e) => apply({ ...current, page: 1, inStock: e.target.checked })}
            className="h-4 w-4 accent-brand"
          />
          In stock only
        </label>
        <Choices title="Brand" options={options.brands} selected={current.brand} onToggle={toggle("brand")} />
        <Choices title="Color" options={options.colors} selected={current.color} onToggle={toggle("color")} />
        <Choices title="Size" options={options.sizes} selected={current.size} onToggle={toggle("size")} />
        {active > 0 && (
          <button type="button" onClick={() => apply(clearFilters(current))} className="text-sm font-medium text-brand underline">
            Clear filters
          </button>
        )}
      </aside>

      <div aria-busy={pending} className={`mt-6 transition-opacity lg:col-start-2 ${pending ? "opacity-50" : ""}`}>
        {children}
      </div>
    </div>
  );
}
