import Link from "next/link";
import { clearFilters, countFilters, toQuery, type BrowseParams } from "@/lib/browse";
import { getFilterOptions, getProducts } from "@/lib/store-api";
import type { Pagination } from "@/lib/types";
import BrowseLayout from "./browse-layout";
import Shelf from "./shelf";

const PER_PAGE = 24;

const hrefFor = (path: string, params: BrowseParams) => {
  const query = toQuery(params).toString();
  return query ? `${path}?${query}` : path;
};

function Pages({ path, params, pagination }: { path: string; params: BrowseParams; pagination: Pagination }) {
  const { page, pages } = pagination;
  if (pages <= 1) return null;
  const link = "rounded-md border border-line bg-surface px-4 py-2 font-medium hover:border-brand";
  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4 text-sm">
      {page > 1 && (
        <Link href={hrefFor(path, { ...params, page: page - 1 })} className={link}>
          Previous
        </Link>
      )}
      <span className="text-muted">
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link href={hrefFor(path, { ...params, page: page + 1 })} className={link}>
          Next
        </Link>
      )}
    </nav>
  );
}

function Empty({ path, params, total }: { path: string; params: BrowseParams; total: number }) {
  const link = "font-medium text-brand underline";
  let message = <>There is nothing here yet. <Link href="/products" className={link}>See all products</Link></>;
  if (total > 0) {
    message = <>This page is past the end of the list. <Link href={hrefFor(path, { ...params, page: 1 })} className={link}>Go to page 1</Link></>;
  } else if (countFilters(params)) {
    message = <>No products match these filters. <Link href={hrefFor(path, clearFilters(params))} className={link}>Clear filters</Link></>;
  } else if (params.search) {
    message = <>No products match “{params.search}”. Check the spelling, or <Link href="/products" className={link}>see all products</Link>.</>;
  }
  return <p className="border-b-8 border-rail bg-stage px-6 py-20 text-center text-ink [&_a]:text-rail">{message}</p>;
}

// The product list with filters, for the whole store or inside one category.
export default async function ProductBrowser({
  path,
  params,
  scope = {},
}: {
  path: string;
  params: BrowseParams;
  scope?: { category?: string; subCategory?: string };
}) {
  const query = toQuery(params);
  query.set("limit", String(PER_PAGE));
  for (const [key, id] of Object.entries(scope)) query.set(key, id);

  const [{ products, pagination }, options] = await Promise.all([getProducts(query), getFilterOptions()]);

  return (
    <BrowseLayout params={params} options={options} total={pagination.total}>
      {products.length ? (
        <Shelf products={products} className="xl:grid-cols-4" />
      ) : (
        <Empty path={path} params={params} total={pagination.total} />
      )}
      {products.length > 0 && <Pages path={path} params={params} pagination={pagination} />}
    </BrowseLayout>
  );
}
