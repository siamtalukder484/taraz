import type { Metadata } from "next";
import { Suspense } from "react";
import { parseBrowseParams, type RawSearchParams } from "@/lib/browse";
import ProductBrowser from "@/components/store/product-browser";
import StoreLoading from "@/components/store/loading";

export const metadata: Metadata = { title: "Products" };

async function Products({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = parseBrowseParams(await searchParams);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10">
      <h1 className="font-display text-4xl leading-tight font-bold break-words font-stretch-110% sm:text-5xl">
        {params.search ? `Results for “${params.search}”` : "All products"}
      </h1>
      <ProductBrowser path="/products" params={params} />
    </div>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <Suspense fallback={<StoreLoading />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}
