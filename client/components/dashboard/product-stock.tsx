"use client";

import { useState } from "react";
import { useApiQuery } from "@/lib/use-api";
import { useOnHide } from "@/lib/use-on-hide";
import type { StockItem } from "@/lib/types";
import StockEditor from "./stock-editor";

// The stock box on the edit product page. It saves separately from the product form.
export default function ProductStock({ productId }: { productId: string }) {
  const { data, error, reload } = useApiQuery<{ item: StockItem }>(`/inventory/${productId}`);
  const [notice, setNotice] = useState("");
  useOnHide(() => setNotice(""));
  const item = data?.item;

  return (
    <section className="mt-6 max-w-xl rounded-lg border border-line bg-surface p-5">
      <h2 className="text-sm font-semibold">{item ? `Stock (${item.total})` : "Stock"}</h2>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      {!item && !error && <p className="mt-3 text-sm text-muted">Loading…</p>}
      {item && (
        <div className="mt-3">
          {item.total === 0 && (
            <p className="mb-2 text-sm text-danger">Shoppers see “Out of stock” until you enter how many you have.</p>
          )}
          <StockEditor
            key={JSON.stringify(item.variants)}
            item={item}
            onSaved={() => {
              setNotice("Stock saved.");
              reload();
            }}
          />
          <p role="status" className="mt-2 min-h-5 text-sm text-ok">
            {notice}
          </p>
        </div>
      )}
    </section>
  );
}
