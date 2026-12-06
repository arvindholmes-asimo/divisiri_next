"use server";

// Anyone can POST to a server action, so every input is checked here.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearAttempts, isBlocked, recordAttempt } from "@/lib/rate-limit";
import { MedusaRequestError, medusa } from "@/lib/medusa";
import { clearToken, writeToken } from "./session";
import { checkLogin, checkRegister, safeNext, type AuthState } from "./validation";

const refresh = () => revalidatePath("/", "layout");
const fail = (message: string, errors = {}, values = {}): AuthState => ({ message, errors, values });

const BUSY = "Too many attempts. Please wait a few minutes and try again.";
const DOWN = "We couldn't reach the shop's servers. Please try again.";

// Only a header the hosting proxy sets itself can be trusted. Without one there is no
// address key, so strangers never share a bucket.
async function addressKey(prefix: string) {
  const ip = (await headers()).get("x-real-ip")?.trim();
  return ip ? `${prefix}-ip:${ip}` : null;
}

const hasStatus = (error: unknown, ...codes: number[]) => error instanceof MedusaRequestError && codes.includes(error.status);

const signIn = async (email: string, password: string) =>
  (await medusa<{ token: string }>("/auth/customer/emailpass", { method: "POST", body: { email, password } })).token;

// A login with no customer record behind it (an earlier sign-up that stopped halfway)
// is useless until the record exists, so it is finished here.
async function ensureCustomer(token: string, profile: { email: string; first_name?: string; last_name?: string }) {
  try {
    await medusa("/store/customers/me", { token });
    return "existing" as const;
  } catch (error) {
    if (!hasStatus(error, 401, 403)) throw error;
  }
  await medusa("/store/customers", { method: "POST", token, body: profile });
  return "created" as const;
}

export async function login(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const input = checkLogin(Object.fromEntries(formData));
  if (!input.ok) return fail("Check the highlighted fields.", input.errors, input.values);
  const { email, password } = input.data;

  const keys = [await addressKey("login"), `login-email:${email}`].filter((key): key is string => key !== null);
  if (keys.some((key) => isBlocked(key))) return fail(BUSY, {}, { email });

  try {
    const token = await signIn(email, password);
    await ensureCustomer(token, { email });
    await writeToken(token);
  } catch (error) {
    if (hasStatus(error, 401)) {
      keys.forEach((key) => recordAttempt(key));
      // The same words for a wrong password and an unknown email, so the form can't be used to find accounts.
      return fail("That email and password don't match.", {}, { email });
    }
    console.error("account: login failed", error instanceof Error ? error.message : "unknown error");
    return fail(DOWN, {}, { email });
  }
  clearAttempts(`login-email:${email}`);
  refresh();
  redirect(safeNext(formData.get("next")));
}

export async function register(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const input = checkRegister(Object.fromEntries(formData));
  if (!input.ok) return fail("Check the highlighted fields.", input.errors, input.values);
  const { email, password, first_name, last_name } = input.data;
  const values = { email, first_name, last_name };

  const keys = [await addressKey("register"), `register-email:${email}`].filter((key): key is string => key !== null);
  if (keys.some((key) => isBlocked(key))) return fail(BUSY, {}, values);
  keys.forEach((key) => recordAttempt(key));

  const exists = () =>
    fail("An account with this email may already exist. Try signing in instead.", { email: "Already in use?" }, values);
  const profile = { email, first_name, last_name };

  let token: string;
  try {
    try {
      // Medusa makes the login first, then the customer record that belongs to it.
      token = (
        await medusa<{ token: string }>("/auth/customer/emailpass/register", { method: "POST", body: { email, password } })
      ).token;
      await medusa("/store/customers", { method: "POST", token, body: profile });
      token = await signIn(email, password);
    } catch (error) {
      if (!hasStatus(error, 401)) throw error;
      // The login already exists. With the right password it is an earlier sign-up that
      // stopped halfway, so it is finished. A finished account is never signed into from here.
      token = await signIn(email, password);
      if ((await ensureCustomer(token, profile)) === "existing") return exists();
    }
    await writeToken(token);
  } catch (error) {
    if (hasStatus(error, 401)) return exists();
    console.error("account: registration failed", error instanceof Error ? error.message : "unknown error");
    return fail(hasStatus(error, 400, 422) ? "We couldn't create the account. Check your details and try again." : DOWN, {}, values);
  }
  refresh();
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await clearToken();
  refresh();
  redirect("/");
}
