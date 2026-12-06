import { z } from "zod";

const name = z.string().trim().min(1).max(80);
const email = z.string().trim().toLowerCase().pipe(z.email().max(200));

export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 128;

const loginSchema = z.object({ email, password: z.string().min(1).max(MAX_PASSWORD) });
const registerSchema = z.object({
  first_name: name,
  last_name: name,
  email,
  password: z.string().min(MIN_PASSWORD).max(MAX_PASSWORD),
});

export type AuthField = "first_name" | "last_name" | "email" | "password";
export type AuthErrors = Partial<Record<AuthField, string>>;
export type AuthState = { message: string; errors: AuthErrors; values: Partial<Record<AuthField, string>> } | null;

const messages: Record<AuthField, string> = {
  first_name: "Enter your first name.",
  last_name: "Enter your last name.",
  email: "Enter a valid email address.",
  password: `Use ${MIN_PASSWORD} to ${MAX_PASSWORD} characters.`,
};

function check<T>(schema: z.ZodType<T>, raw: Record<string, unknown>, fields: AuthField[]) {
  const input = Object.fromEntries(fields.map((field) => [field, typeof raw[field] === "string" ? raw[field] : ""]));
  const result = schema.safeParse(input);
  if (result.success) return { ok: true as const, data: result.data };
  const errors: AuthErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as AuthField;
    errors[field] ??= field === "password" && fields.length === 2 ? "Enter your password." : messages[field];
  }
  // The password is never sent back to the browser.
  const values: Partial<Record<AuthField, string>> = { ...input };
  delete values.password;
  return { ok: false as const, errors, values };
}

export const checkLogin = (raw: Record<string, unknown>) => check(loginSchema, raw, ["email", "password"]);
export const checkRegister = (raw: Record<string, unknown>) =>
  check(registerSchema, raw, ["first_name", "last_name", "email", "password"]);

// Only paths inside this shop are allowed after signing in, so a crafted link
// can't send a shopper to another site.
export function safeNext(value: unknown, fallback = "/account") {
  if (typeof value !== "string") return fallback;
  if (!/^\/(?![/\\])[\w\-./?=&%]*$/.test(value)) return fallback;
  // Sending a signed-in shopper back to these pages would loop.
  if (/^\/(login|register)(?![\w-])/.test(value)) return fallback;
  return value;
}
