import Link from "next/link";

export default function Home() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-20">
      <p className="text-sm font-medium uppercase tracking-widest text-brand">Taraz</p>
      <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Everyday things, made well.
      </h1>
      <p className="mt-4 max-w-md text-muted">The store is being set up. Create an account to be ready when it opens.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/register" className="rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark">
          Create account
        </Link>
        <Link href="/login" className="rounded-md border border-line px-4 py-2.5 text-sm font-medium hover:bg-surface">
          Log in
        </Link>
      </div>
    </section>
  );
}
