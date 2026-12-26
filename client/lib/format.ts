// Change these to match the store's currency.
const CURRENCY_SYMBOL = "৳";

export const formatPrice = (amount: number) =>
  `${CURRENCY_SYMBOL}${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
