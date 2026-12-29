// Change these to match the store's currency. "en-IN" groups digits the way
// Bangladesh does (1,00,000), and a fixed locale keeps server and browser the same.
const CURRENCY_SYMBOL = "৳";
const PRICE_LOCALE = "en-IN";

export const formatPrice = (amount: number) =>
  `${CURRENCY_SYMBOL}${amount.toLocaleString(PRICE_LOCALE, {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
