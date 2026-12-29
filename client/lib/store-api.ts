import { cache } from "react";
import type { Category, Pagination, Product } from "./types";

// Server Components read the public API directly, without the /api proxy or a login.
// Client Components use lib/api.ts instead.
const API_URL = process.env.API_URL || "http://localhost:5000";

// cache(): the header and the page can ask for the same thing in one request.
// Returns null when the API answers 404.
const get = cache(async (path: string): Promise<unknown> => {
  const res = await fetch(`${API_URL}/api/v1${path}`, { signal: AbortSignal.timeout(10_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Store API answered ${res.status} for ${path}`);
  return (await res.json()).data;
});

export type ProductPage = { products: Product[]; pagination: Pagination };
export type FilterOptions = { brands: string[]; sizes: string[]; colors: string[]; price: { min: number; max: number } };
export type Aisle = Category & { subCategories: Category[] };

export const getProducts = async (query: URLSearchParams | string) =>
  (await get(`/products?${query}`)) as ProductPage;

export const getProduct = async (slug: string) => {
  const data = (await get(`/products/${encodeURIComponent(slug)}`)) as { product: Product } | null;
  return data?.product ?? null;
};

export const getFilterOptions = async () =>
  ((await get("/products/filters")) as { options: FilterOptions }).options;

export const getCategory = async (slug: string) => {
  const data = (await get(`/categories/${encodeURIComponent(slug)}`)) as { category: Aisle } | null;
  if (!data) return null;
  // The API sorts capitals before small letters here; shoppers expect plain A to Z.
  data.category.subCategories.sort((a, b) => a.name.localeCompare(b.name));
  return data.category;
};

// Top-level categories, each with its sub-categories.
export const getAisles = async (): Promise<Aisle[]> => {
  const { categories } = (await get("/categories?limit=100")) as { categories: Category[] };
  return categories
    .filter((c) => !c.parent)
    .map((c) => ({ ...c, subCategories: categories.filter((sub) => sub.parent?._id === c._id) }));
};
