import type { Metadata } from "next";
import Link from "next/link";
import { TrackEvent } from "@/components/analytics/track-event";
import { rupees } from "@/components/checkout/summary";
import { getPlacedOrder } from "@/modules/checkout/cart";

export const metadata: Metadata = { title: "Order placed | DiviSiri Shop", robots: { index: false } };

export default async function OrderPlacedPage() {
  const order = await getPlacedOrder();
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {order ? (
        <>
          <TrackEvent
            event="purchase"
            transactionId={String(order.display_id)}
            value={Number(order.total)}
            shipping={Number(order.shipping_total ?? 0)}
            items={order.items.map((item) => ({
              item_id: item.product_handle ?? item.id,
              item_name: item.product_title,
              price: Math.round((Number(item.total) / Number(item.quantity)) * 100) / 100,
              quantity: Number(item.quantity),
            }))}
          />
          <h1 className="text-3xl">Order #{order.display_id} placed</h1>
          <p className="mt-2 text-ink-2">Keep this number. Order details are linked to {order.email}.</p>
          <ul className="mt-6 divide-y divide-rule">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 py-3">
                <span>
                  {item.product_title} × {item.quantity}
                </span>
                <span className="tabular-nums">{rupees(item.total)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-right font-semibold tabular-nums">Total {rupees(order.total)}</p>
        </>
      ) : (
        <h1 className="text-3xl">No recent order</h1>
      )}
      <Link href="/shop" className="mt-6 inline-block font-semibold text-accent underline-offset-4 hover:underline">
        Continue shopping
      </Link>
    </main>
  );
}
