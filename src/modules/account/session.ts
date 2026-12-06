import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getEnv } from "@/lib/env";
import { MedusaRequestError, medusa } from "@/lib/medusa";

const TOKEN_COOKIE = "customer_token";
// Medusa's login token lasts one day by default, so the cookie does too.
const MAX_AGE = 60 * 60 * 24;

export type Customer = { id: string; email: string; first_name: string | null; last_name: string | null };

export type AccountOrder = {
  id: string;
  display_id: number;
  created_at: string;
  total: number;
  status: string;
  fulfillment_status?: string;
  items: { id: string; product_title: string; quantity: number }[];
};

export async function readToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value ?? null;
}

// Only server actions may write cookies.
export async function writeToken(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: getEnv().APP_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearToken() {
  (await cookies()).delete(TOKEN_COOKIE);
}

// The signed-in customer, or null. A rejected token means "signed out"; any other
// failure is thrown so the page doesn't wrongly show a signed-out shopper.
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const token = await readToken();
  if (!token) return null;
  try {
    const { customer } = await medusa<{ customer: Customer }>("/store/customers/me?fields=id,email,first_name,last_name", { token });
    return customer;
  } catch (error) {
    if (error instanceof MedusaRequestError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
});

export async function listOrders(): Promise<AccountOrder[]> {
  const token = await readToken();
  if (!token) return [];
  const { orders } = await medusa<{ orders: AccountOrder[] }>(
    "/store/orders?fields=id,display_id,created_at,total,status,fulfillment_status,items.id,items.product_title,items.quantity&order=-created_at&limit=20",
    { token },
  );
  return orders;
}
