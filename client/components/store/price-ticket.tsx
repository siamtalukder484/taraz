import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

const SIZES = {
  sm: "px-2 pt-1 text-lg sm:px-2.5 sm:text-xl",
  lg: "px-4 pt-2.5 pb-0.5 text-4xl sm:px-5 sm:text-6xl",
};

// The label clipped to the shelf edge: white normally, marigold when reduced.
export default function PriceTicket({ product, size = "sm" }: { product: Product; size?: keyof typeof SIZES }) {
  const { price, compareAtPrice } = product;
  const reduced = compareAtPrice != null && compareAtPrice > price;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-3">
      <span
        className={`rounded-xs font-display leading-none font-bold text-ink font-stretch-75% ${SIZES[size]} ${reduced ? "bg-ticket" : "bg-stage"}`}
      >
        {reduced && <span className="sr-only">Now </span>}
        {formatPrice(price)}
      </span>
      {reduced && (
        <span className={`text-white/85 ${size === "lg" ? "text-base sm:text-lg" : "text-xs sm:text-sm"}`}>
          <span className="sr-only">Was </span>
          <s>{formatPrice(compareAtPrice)}</s>
        </span>
      )}
    </span>
  );
}
