import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 bg-rail text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10">
        <p className="font-display text-3xl leading-none font-extrabold font-stretch-125%">Taraz</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/products" className="hover:underline">
            All products
          </Link>
          <Link href="/account/orders" className="hover:underline">
            My orders
          </Link>
          <Link href="/account" className="hover:underline">
            My account
          </Link>
        </nav>
      </div>
    </footer>
  );
}
