// Holds the page's shape while the products load.
export default function StoreLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-6xl px-4 py-10">
      <span className="sr-only">Loading…</span>
      <div className="h-10 w-56 rounded-xs bg-line" />
      <div className="mt-10 h-72 border-b-[2.75rem] border-rail bg-stage" />
    </div>
  );
}
