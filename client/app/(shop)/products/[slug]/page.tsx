import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { parseDescription } from "@/lib/description";
import { getProduct, getProducts } from "@/lib/store-api";
import type { Product } from "@/lib/types";
import Gallery from "@/components/store/gallery";
import PriceTicket from "@/components/store/price-ticket";
import Shelf from "@/components/store/shelf";
import StoreLoading from "@/components/store/loading";

type Props = PageProps<"/products/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };
  const description = product.description.replace(/\s+/g, " ").slice(0, 155) || undefined;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: product.images.slice(0, 1).map((i) => i.url) },
  };
}

function Available({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null;
  return (
    <div>
      <h2 className="text-sm text-muted">{label}</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {values.map((value) => (
          <li key={value} className="rounded-xs border border-line bg-surface px-3 py-1.5 text-sm font-medium">
            {value}
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Related({ product }: { product: Product }) {
  const { products } = await getProducts(`category=${product.category._id}&sort=popular&limit=5`);
  const others = products.filter((p) => p._id !== product._id).slice(0, 4);
  if (!others.length) return null;
  return (
    <section className="mt-20">
      <h2 className="mb-6 font-display text-3xl font-bold font-stretch-110%">More in {product.category.name}</h2>
      <Shelf products={others} />
    </section>
  );
}

async function ProductDetails({ params }: Pick<Props, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const { category, subCategory } = product;
  const { paragraphs, specs } = parseDescription(product.description);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
        <ol className="flex flex-wrap gap-x-2">
          {[category, ...(subCategory ? [subCategory] : [])].map((c, i) => (
            <li key={c._id}>
              {i > 0 && <span aria-hidden="true" className="mr-2">/</span>}
              <Link href={`/category/${c.slug}`} className="hover:text-brand hover:underline">
                {c.name}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        <Gallery key={product._id} images={product.images} name={product.name}>
          <PriceTicket product={product} size="lg" />
        </Gallery>
        <div className="space-y-7 md:pt-4">
          <div>
            <h1 className="font-display text-4xl leading-none font-bold text-balance font-stretch-110% lg:text-5xl">{product.name}</h1>
            {product.brand && <p className="mt-3 text-muted">By {product.brand}</p>}
          </div>
          <Available label="Colors" values={product.colors} />
          <Available label="Sizes" values={product.sizes} />
          {paragraphs.length > 0 && (
            <div className="max-w-prose space-y-3 leading-relaxed">
              {paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
          )}
          {specs.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold font-stretch-110%">Specifications</h2>
              <dl className="mt-3 border-t border-line text-sm">
                {specs.map(({ label, values }, i) => (
                  <div key={i} className="grid gap-x-6 gap-y-1 border-b border-line py-3 sm:grid-cols-[9rem_1fr]">
                    <dt className="font-medium">{label}</dt>
                    <dd className="space-y-1 text-muted">
                      {values.map((value, j) => (
                        <p key={j}>{value}</p>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {product.sku && <p className="text-sm text-muted">SKU: {product.sku}</p>}
        </div>
      </div>

      <Suspense>
        <Related product={product} />
      </Suspense>
    </div>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<StoreLoading />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}
