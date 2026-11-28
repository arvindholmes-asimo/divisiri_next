import { z } from "zod";
import { MAX_QUANTITY } from "./cart-state";

const line = (max: number) => z.string().trim().min(1).max(max);

export const detailsSchema = z.object({
  email: z.string().trim().pipe(z.email().max(200)),
  first_name: line(80),
  last_name: line(80),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/)),
  address_1: line(200),
  address_2: z.string().trim().max(200).default(""),
  city: line(80),
  province: line(80),
  postal_code: z.string().trim().regex(/^[1-9]\d{5}$/),
});

export type DetailsField = keyof typeof detailsSchema.shape;

const fieldMessages: Record<DetailsField, string> = {
  email: "Enter a valid email address.",
  phone: "Enter a 10-digit mobile number.",
  first_name: "Enter your first name.",
  last_name: "Enter your last name.",
  address_1: "Enter your address.",
  address_2: "Use 200 characters or fewer.",
  city: "Enter your city.",
  province: "Enter your state.",
  postal_code: "Enter a 6-digit PIN code.",
};

export type DetailsValues = Record<DetailsField, string>;
export type DetailsErrors = Partial<Record<DetailsField, string>>;

// Checks the delivery form. After a mistake the typed values come back, so the form
// can be redrawn without losing them.
export function checkDetails(raw: Record<string, unknown>) {
  // Only the form's own fields are kept, as text of a sensible length.
  const values = Object.fromEntries(
    Object.keys(fieldMessages).map((name) => [name, typeof raw[name] === "string" ? raw[name].slice(0, 200) : ""]),
  ) as DetailsValues;
  const result = detailsSchema.safeParse(values);
  if (result.success) return { ok: true as const, data: result.data };
  const errors: DetailsErrors = {};
  for (const issue of result.error.issues) {
    const name = issue.path[0] as DetailsField;
    errors[name] = fieldMessages[name];
  }
  return { ok: false as const, values, errors };
}

export const lineSchema = z.object({
  line_id: z.string().regex(/^cali_[A-Za-z0-9]{10,40}$/),
  quantity: z.coerce.number().int().min(0).max(MAX_QUANTITY),
});

// The only messages the delivery form shows. Cart messages are in cart-state.ts.
export const messages = {
  details: "Check the highlighted details.",
  delivery: "Delivery isn't available for this order yet.",
  server: "Something went wrong. Please try again.",
} as const;

export type DetailsState = { message: string; errors: DetailsErrors; values: DetailsValues } | null;
