import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-20">
      <h1 className="font-display text-4xl font-bold font-stretch-110% sm:text-5xl">This isn&apos;t on our shelves</h1>
      <p className="mt-3 text-muted">It may have been removed, or the link may be wrong.</p>
      <Link href="/products" className="mt-6 inline-block rounded-md bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark">
        See all products
      </Link>
    </div>
  );
}
