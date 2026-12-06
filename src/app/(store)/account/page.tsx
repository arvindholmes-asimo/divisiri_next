import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { rupees } from "@/components/checkout/summary";
import { primaryButton } from "@/components/checkout/styles";
import { logout } from "@/modules/account/actions";
import { getCustomer, listOrders } from "@/modules/account/session";

export const metadata: Metadata = { title: "Your account | DiviSiri Shop", robots: { index: false } };

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/login?next=/account");
  // Orders failing to load must not hide the rest of the account.
  const orders = await listOrders().catch(() => null);
  const name = [customer.first_name, customer.last_name].filter(Boolean).join(" ");

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">{name ? `Hello, ${name}` : "Your account"}</h1>
      <p className="mt-2 text-ink-2">{customer.email}</p>

      <h2 className="mt-10 text-title">Your orders</h2>
      {orders === null ? (
        <p className="mt-3 text-sm text-ink-2">Your orders couldn&apos;t be loaded. Please try again shortly.</p>
      ) : orders.length === 0 ? (
        <p className="mt-3 text-sm text-ink-2">
          No orders yet.{" "}
          <Link href="/shop" className="font-semibold text-accent underline-offset-4 hover:underline">
            Start shopping
          </Link>
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-rule">
          {orders.map((order) => (
            <li key={order.id} className="py-4">
              <div className="flex justify-between gap-4">
                <span className="font-semibold">Order #{order.display_id}</span>
                <span className="tabular-nums">{rupees(Number(order.total))}</span>
              </div>
              <p className="text-sm text-muted">
                {date.format(new Date(order.created_at))} · {order.fulfillment_status?.replaceAll("_", " ") ?? order.status}
              </p>
              <p className="mt-1 text-sm text-ink-2">
                {order.items.map((item) => `${item.product_title} × ${item.quantity}`).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form action={logout} className="mt-10">
        <button type="submit" className={`${primaryButton} bg-paper-3! text-ink! hover:bg-paper-2!`}>
          Sign out
        </button>
      </form>
    </main>
  );
}
