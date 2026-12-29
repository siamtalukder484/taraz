import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getAisles, getProducts, type Aisle } from "@/lib/store-api";
import type { Product } from "@/lib/types";
import PriceTicket from "@/components/store/price-ticket";
import Shelf from "@/components/store/shelf";
import StoreLoading from "@/components/store/loading";

const heading = "font-display text-3xl leading-tight font-bold font-stretch-110% sm:text-4xl";

// The newest product on a shelf as wide as the window.
function Hero({ product }: { product: Product }) {
  const href = `/products/${product.slug}`;
  const image = product.images[0];
  return (
    <section>
      <div className="bg-stage text-ink">
        <div className="mx-auto grid max-w-6xl items-center gap-x-8 px-4 md:grid-cols-2">
          <div className="pt-10 md:py-16">
            <h1 className="font-display text-5xl leading-[0.95] font-bold text-balance font-stretch-110% lg:text-7xl">{product.name}</h1>
            <p className="mt-4 text-lg">
              Just added to{" "}
              <Link href={`/category/${product.category.slug}`} className="underline hover:text-rail">
                {product.category.name}
              </Link>
              .
            </p>
            <Link href={href} className="mt-7 inline-block rounded-md bg-rail px-6 py-3 font-medium text-white hover:bg-ink">
              View product
            </Link>
          </div>
          {image && (
            <Link href={href} aria-label={product.name} className="relative block aspect-square max-h-[34rem] w-full">
              <Image src={image.url} alt="" fill preload sizes="(min-width: 768px) 560px, 100vw" className="object-contain object-bottom" />
            </Link>
          )}
        </div>
      </div>
      <div className="bg-rail">
        <div className="mx-auto flex max-w-6xl px-4 py-3">
          <PriceTicket product={product} size="lg" />
        </div>
      </div>
    </section>
  );
}

function Aisles({ aisles }: { aisles: Aisle[] }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-16">
      <h2 className="sr-only">Categories</h2>
      <ul className="grid gap-x-10 md:grid-cols-2">
        {aisles.map((c) => (
          <li key={c._id} className="flex items-start justify-between gap-4 border-b border-line py-6">
            <div className="min-w-0">
              <Link href={`/category/${c.slug}`} className={`${heading} hover:text-brand hover:underline`}>
                {c.name}
              </Link>
              {c.subCategories.length > 0 && (
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted">
                  {c.subCategories.map((sub) => (
                    <Link key={sub._id} href={`/category/${sub.slug}`} className="hover:text-brand hover:underline">
                      {sub.name}
                    </Link>
                  ))}
                </p>
              )}
            </div>
            {c.image && <Image src={c.image.url} alt="" width={72} height={72} className="h-18 w-18 shrink-0 rounded-md object-cover" />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Row({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-16">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className={heading}>{title}</h2>
        <Link href={href} className="text-sm font-medium whitespace-nowrap text-brand underline">
          See all
        </Link>
      </div>
      <Shelf products={products} />
    </section>
  );
}

async function Storefront() {
  const [newest, popular, aisles] = await Promise.all([
    getProducts("sort=newest&limit=9"),
    getProducts("sort=popular&limit=4"),
    getAisles(),
  ]);
  const [latest, ...others] = newest.products;
  const bestSelling = popular.products.filter((p) => p.soldCount > 0);

  return (
    <>
      {latest ? (
        <Hero product={latest} />
      ) : (
        <section className="border-b-[2.75rem] border-rail bg-stage px-4 py-24 text-center text-ink">
          <h1 className="font-display text-5xl font-bold font-stretch-110%">The shelves are being stocked</h1>
          <p className="mt-4 text-lg">Products will appear here as soon as they are added.</p>
        </section>
      )}
      {aisles.length > 0 && <Aisles aisles={aisles} />}
      <Row title="New in" href="/products" products={others} />
      <Row title="Best selling" href="/products?sort=popular" products={bestSelling} />
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<StoreLoading />}>
      <Storefront />
    </Suspense>
  );
}
