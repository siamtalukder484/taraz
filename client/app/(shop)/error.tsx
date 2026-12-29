"use client";

import { useEffect } from "react";

export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-20">
      <h1 className="font-display text-4xl font-bold font-stretch-110% sm:text-5xl">The store didn&apos;t load</h1>
      <p className="mt-3 text-muted">Our server isn&apos;t answering. Wait a moment, then try again.</p>
      <button onClick={() => retry()} className="mt-6 rounded-md bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark">
        Try again
      </button>
    </div>
  );
}
