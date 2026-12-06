"use server";

// Anyone can POST to a server action, so every input is checked here.
// The cart is always the one named by the caller's own cookie.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MedusaRequestError, medusa } from "@/lib/medusa";
import { readToken } from "@/modules/account/session";
import { getProduct } from "@/modules/catalog/queries";
import { getRegionId } from "@/modules/catalog/region";
import {
  PAYMENT_PROVIDER, createCart, getCart, listShippingOptions, rememberOrder, type Cart,
} from "./cart";
import { MAX_QUANTITY, quantityOf, toCartView, type CartResult } from "./cart-state";
import { checkDetails, lineSchema, messages, type DetailsState, type DetailsValues } from "./validation";

async function attempt(task: () => Promise<unknown>) {
  try {
    await task();
    return true;
  } catch (error) {
    console.error("checkout:", error instanceof Error ? error.message : "unknown error");
    return false;
  }
}

// Sends every page, the header included, a fresh copy of the cart.
const refreshCart = () => revalidatePath("/", "layout");

export async function addToCart(slug: string): Promise<CartResult> {
  let full = false;
  // The variant is looked up here, so hidden or unpriced products cannot be added.
  const ok = await attempt(async () => {
    const product = await getProduct(String(slug));
    if (!product?.variantId || product.pricePaise === null) throw new Error("product is not for sale");
    const cart = await getCart();
    if (cart && quantityOf(toCartView(cart), product.slug) >= MAX_QUANTITY) {
      full = true;
      return;
    }
    const cartId = cart?.id ?? (await createCart(await getRegionId()));
    await medusa(`/store/carts/${cartId}/line-items`, {
      method: "POST",
      body: { variant_id: product.variantId, quantity: 1 },
    });
  });
  // Also after a failure, so a stale screen corrects itself.
  refreshCart();
  if (full) return { ok: false, problem: "limit" };
  return ok ? { ok: true } : { ok: false, problem: "add" };
}

// A quantity of 0 removes the line.
export async function updateLine(lineId: string, quantity: number): Promise<CartResult> {
  const input = lineSchema.safeParse({ line_id: lineId, quantity });
  const ok =
    input.success &&
    (await attempt(async () => {
      const cart = await getCart();
      if (!cart) throw new Error("there is no cart to change");
      const path = `/store/carts/${cart.id}/line-items/${input.data.line_id}`;
      await (input.data.quantity === 0
        ? medusa(path, { method: "DELETE" })
        : medusa(path, { method: "POST", body: { quantity: input.data.quantity } }));
    }));
  refreshCart();
  return ok ? { ok: true } : { ok: false, problem: "update" };
}

// After a problem the form gets back what was typed. Success moves on to payment.
export async function saveDetails(_previous: DetailsState, formData: FormData): Promise<DetailsState> {
  const raw = Object.fromEntries(formData);
  const input = checkDetails(raw);
  if (!input.ok) return { message: messages.details, errors: input.errors, values: input.values };
  const typed = raw as DetailsValues;
  const problem = (message: string) => ({ message, errors: {}, values: typed });
  const cart = await getCart();
  if (!cart || cart.items.length === 0) redirect("/cart");

  let deliverable = true;
  const ok = await attempt(async () => {
    const { email, ...address } = input.data;
    const full = { ...address, country_code: "in" };
    await medusa(`/store/carts/${cart.id}`, {
      method: "POST",
      body: { email, shipping_address: full, billing_address: full },
    });
    // A signed-in shopper's order must belong to their account, or it never shows under "Your orders".
    const token = await readToken();
    if (token) {
      await medusa(`/store/carts/${cart.id}/customer`, { method: "POST", token, body: {} }).catch((error: unknown) => {
        // An expired sign-in must not stop a guest-style checkout.
        if (!(error instanceof MedusaRequestError && [401, 403].includes(error.status))) throw error;
      });
    }
    const [option] = await listShippingOptions(cart.id);
    if (!option) {
      deliverable = false;
      return;
    }
    await medusa(`/store/carts/${cart.id}/shipping-methods`, { method: "POST", body: { option_id: option.id } });
  });
  // The delivery charge changes the total shown in the header.
  refreshCart();
  if (!ok) return problem(messages.server);
  if (!deliverable) return problem(messages.delivery);
  redirect("/checkout?step=pay");
}

export type PaymentStart =
  | { ok: true; keyId: string; orderId: string; amount: number; email: string; phone: string; name: string }
  | { ok: false };

const pendingSession = (cart: Cart) =>
  cart.payment_collection?.payment_sessions?.find(
    (session) => session.provider_id === PAYMENT_PROVIDER && session.status === "pending",
  );

export async function startPayment(): Promise<PaymentStart> {
  const cart = await getCart();
  if (!cart || !cart.email || !cart.shipping_methods?.length) return { ok: false };
  try {
    // Medusa drops the session when the cart changes, so an existing one still matches.
    // Reusing it means a retry can't create a second order for the same cart.
    let data = pendingSession(cart)?.data;
    if (!data) {
      const collectionId =
        cart.payment_collection?.id ??
        (
          await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", {
            method: "POST",
            body: { cart_id: cart.id },
          })
        ).payment_collection.id;
      const { payment_collection } = await medusa<{ payment_collection: NonNullable<Cart["payment_collection"]> }>(
        `/store/payment-collections/${collectionId}/payment-sessions`,
        { method: "POST", body: { provider_id: PAYMENT_PROVIDER } },
      );
      data = pendingSession({ ...cart, payment_collection })?.data;
    }
    const { key_id, order_id, amount } = data ?? {};
    if (typeof key_id !== "string" || typeof order_id !== "string" || typeof amount !== "number") {
      throw new Error("payment session is incomplete");
    }
    const address = cart.shipping_address;
    return {
      ok: true,
      keyId: key_id,
      orderId: order_id,
      amount,
      email: cart.email,
      phone: address?.phone ?? "",
      name: `${address?.first_name ?? ""} ${address?.last_name ?? ""}`.trim(),
    };
  } catch (error) {
    console.error("checkout:", error instanceof Error ? error.message : "unknown error");
    return { ok: false };
  }
}

// The browser's word is not proof of payment: the backend asks Razorpay before it makes an order.
export async function placeOrder(): Promise<{ ok: false }> {
  const cart = await getCart();
  if (!cart) return { ok: false };
  let orderId: string | undefined;
  await attempt(async () => {
    const result = await medusa<{ type: "order" | "cart"; order?: { id: string } }>(
      `/store/carts/${cart.id}/complete`,
      { method: "POST", body: {} },
    );
    if (result.type === "order") orderId = result.order?.id;
  });
  if (!orderId) return { ok: false };
  await rememberOrder(orderId);
  refreshCart();
  redirect("/order/placed");
}
