import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { getAisles } from "@/lib/store-api";
import AccountNav from "./account-nav";
import CartLink from "./cart-link";

async function CategoryLinks() {
  // The header is on every page, so a failed request only hides these links.
  const aisles = await getAisles().catch(() => []);
  return aisles.map((c) => (
    <Link key={c._id} href={`/category/${c.slug}`} className="py-2.5 whitespace-nowrap hover:text-brand hover:underline">
      {c.name}
    </Link>
  ));
}

export default function Header() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 pt-4 pb-2">
        <Link href="/" className="font-display text-3xl leading-none font-extrabold text-brand font-stretch-125%">
          Taraz
        </Link>
        <Form action="/products" role="search" className="order-last flex w-full sm:order-none sm:w-auto sm:max-w-md sm:flex-1">
          <input
            type="search"
            name="search"
            required
            maxLength={100}
            aria-label="Search products"
            placeholder="Search products"
            className="min-w-0 flex-1 rounded-l-md border border-r-0 border-line bg-background px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-r-md bg-rail px-4 text-sm font-medium text-white hover:bg-brand">
            Search
          </button>
        </Form>
        <div className="flex items-center gap-5">
          <AccountNav />
          <CartLink />
        </div>
      </div>
      <nav aria-label="Categories" className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 text-sm">
        <Link href="/products" className="py-2.5 font-medium whitespace-nowrap hover:text-brand hover:underline">
          All products
        </Link>
        <Suspense>
          <CategoryLinks />
        </Suspense>
      </nav>
    </header>
  );
}
