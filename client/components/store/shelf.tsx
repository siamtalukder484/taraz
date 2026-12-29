import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import PriceTicket from "./price-ticket";

function ShelfItem({ product }: { product: Product }) {
  const image = product.images[0];
  return (
    <li>
      <Link href={`/products/${product.slug}`} className="group block h-full focus-visible:outline-offset-4">
        <div className="relative aspect-square bg-stage">
          {image && (
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1024px) 290px, (min-width: 768px) 33vw, 50vw"
              className={`object-contain p-3 sm:p-5 ${product.inStock ? "" : "opacity-45"}`}
            />
          )}
        </div>
        <div className="flex min-h-15 items-center bg-rail sm:min-h-11 px-3 py-1.5 sm:px-4">
          <PriceTicket product={product} />
        </div>
        <div className="px-3 pt-3 sm:px-4">
          <h3 className="line-clamp-2 leading-snug font-medium group-hover:text-brand group-hover:underline">{product.name}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {product.inStock ? product.brand || product.subCategory?.name || product.category.name : "Out of stock"}
          </p>
        </div>
      </Link>
    </li>
  );
}

// No gap between columns, so the shelf edge runs unbroken along each row.
export default function Shelf({ products, className = "lg:grid-cols-4" }: { products: Product[]; className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-y-10 md:grid-cols-3 ${className}`}>
      {products.map((p) => (
        <ShelfItem key={p._id} product={p} />
      ))}
    </ul>
  );
}
