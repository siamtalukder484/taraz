// The product list's filters live in the URL, so a filtered page can be shared,
// bookmarked and reached with the back button.

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type BrowseParams = {
  search: string;
  brand: string[];
  size: string[];
  color: string[];
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  sort: string;
  page: number;
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
];
const DEFAULT_SORT = SORT_OPTIONS[0].value;
const MAX_PRICE = 10_000_000;

const list = (value: string | string[] | undefined) =>
  [...new Set([value ?? []].flat().map((v) => v.trim()))].filter((v) => v && v.length <= 40).slice(0, 30);

const first = (value: string | string[] | undefined) => ([value ?? ""].flat()[0] ?? "").trim();

const price = (value: string | string[] | undefined) => {
  const text = first(value);
  const amount = Number(text);
  return text && amount >= 0 && amount <= MAX_PRICE ? String(amount) : "";
};

// Anyone can edit the URL, so drop values the API would refuse.
export const parseBrowseParams = (raw: RawSearchParams): BrowseParams => {
  let [minPrice, maxPrice] = [price(raw.minPrice), price(raw.maxPrice)];
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) [minPrice, maxPrice] = [maxPrice, minPrice];
  const page = Number(first(raw.page));
  const sort = first(raw.sort);
  return {
    search: first(raw.search).slice(0, 100),
    brand: list(raw.brand),
    size: list(raw.size),
    color: list(raw.color),
    minPrice,
    maxPrice,
    inStock: first(raw.inStock) === "true",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : DEFAULT_SORT,
    page: Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1,
  };
};

// Leaves out defaults, to keep URLs short.
export const toQuery = (params: BrowseParams) => {
  const query = new URLSearchParams();
  for (const key of ["search", "minPrice", "maxPrice"] as const) if (params[key]) query.set(key, params[key]);
  for (const key of ["brand", "size", "color"] as const) params[key].forEach((v) => query.append(key, v));
  if (params.inStock) query.set("inStock", "true");
  if (params.sort !== DEFAULT_SORT) query.set("sort", params.sort);
  if (params.page > 1) query.set("page", String(params.page));
  return query;
};

export const countFilters = (p: BrowseParams) =>
  p.brand.length + p.size.length + p.color.length + (p.minPrice || p.maxPrice ? 1 : 0) + (p.inStock ? 1 : 0);

export const clearFilters = (p: BrowseParams): BrowseParams => ({
  ...p,
  brand: [],
  size: [],
  color: [],
  minPrice: "",
  maxPrice: "",
  inStock: false,
  page: 1,
});
