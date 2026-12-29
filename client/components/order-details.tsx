import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { optionsOf } from "@/lib/orders";
import type { AdminOrder, Order } from "@/lib/types";

// What was ordered and what it costs. Used by the customer's page and the dashboard.
export function OrderItems({ order }: { order: Order | AdminOrder }) {
  const row = "flex justify-between gap-4";
  return (
    <div>
      <ul className="border-t border-line">
        {order.items.map((item, i) => (
          <li key={i} className="flex gap-4 border-b border-line py-4">
            <div className="relative h-16 w-16 shrink-0 bg-stage">
              {item.image && <Image src={item.image} alt="" fill sizes="64px" className="object-contain p-1" />}
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <Link href={`/products/${item.slug}`} className="font-medium hover:text-brand hover:underline">
                {item.name}
              </Link>
              {optionsOf(item) && <p className="text-muted">{optionsOf(item)}</p>}
              <p className="text-muted">
                {item.quantity} × {formatPrice(item.price)}
              </p>
            </div>
            <p className="text-sm font-medium tabular-nums">{formatPrice(item.lineTotal)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-4 ml-auto max-w-xs space-y-1.5 text-sm">
        <div className={row}>
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className={row}>
          <dt className="text-muted">Delivery to {order.address.district}</dt>
          <dd className="tabular-nums">{formatPrice(order.deliveryCharge)}</dd>
        </div>
        <div className={`${row} border-t border-line pt-2 text-base font-semibold`}>
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(order.total)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function AddressLines({ address }: { address: Order["address"] }) {
  return (
    <address className="text-sm leading-relaxed not-italic">
      <span className="font-medium">{address.name}</span>
      <br />
      <a href={`tel:${address.phone}`} className="hover:underline">
        {address.phone}
      </a>
      <br />
      <span className="text-muted">
        {address.fullAddress}, {address.district}
      </span>
    </address>
  );
}
