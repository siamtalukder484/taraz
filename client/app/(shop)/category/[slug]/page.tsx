import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { parseBrowseParams } from "@/lib/browse";
import { getCategory } from "@/lib/store-api";
import ProductBrowser from "@/components/store/product-browser";
import StoreLoading from "@/components/store/loading";

type Props = PageProps<"/category/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return { title: "Category not found" };
  return { title: category.name, description: category.description || undefined };
}

async function CategoryProducts({ params, searchParams }: Props) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();
  const { parent, subCategories } = category;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10">
      {parent && (
        <p className="mb-2 text-sm text-muted">
          In{" "}
          <Link href={`/category/${parent.slug}`} className="underline hover:text-brand">
            {parent.name}
          </Link>
        </p>
      )}
      <h1 className="font-display text-4xl leading-tight font-bold font-stretch-110% sm:text-5xl">{category.name}</h1>
      {category.description && <p className="mt-2 max-w-prose text-muted">{category.description}</p>}
      {subCategories.length > 0 && (
        <nav aria-label={`Inside ${category.name}`} className="mt-5 flex flex-wrap gap-2">
          {subCategories.map((sub) => (
            <Link
              key={sub._id}
              href={`/category/${sub.slug}`}
              className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-brand hover:text-brand"
            >
              {sub.name}
            </Link>
          ))}
        </nav>
      )}
      <ProductBrowser
        path={`/category/${category.slug}`}
        params={parseBrowseParams(await searchParams)}
        scope={parent ? { subCategory: category._id } : { category: category._id }}
      />
    </div>
  );
}

export default function CategoryPage(props: Props) {
  return (
    <Suspense fallback={<StoreLoading />}>
      <CategoryProducts {...props} />
    </Suspense>
  );
}
