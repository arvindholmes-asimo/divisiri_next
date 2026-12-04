import { formatPaise } from "@/lib/money";
import type { CartView } from "@/modules/checkout/cart-state";

export const rupees = (amount: number) => formatPaise(Math.round(amount * 100));

type TotalsCart = Pick<CartView, "itemTotal" | "shippingTotal" | "total" | "hasShipping">;

export function Totals({ cart }: { cart: TotalsCart }) {
  return (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between">
        <dt>Items</dt>
        <dd className="tabular-nums">{rupees(cart.itemTotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Delivery</dt>
        <dd className="tabular-nums">{cart.hasShipping ? rupees(cart.shippingTotal) : "Added at checkout"}</dd>
      </div>
      <div className="flex justify-between border-t border-rule pt-2 text-base font-semibold">
        <dt>Total (inclusive of taxes)</dt>
        <dd className="tabular-nums">{rupees(cart.total)}</dd>
      </div>
    </dl>
  );
}
