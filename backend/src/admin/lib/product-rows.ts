// Turns Medusa admin products into rows for the product overview page.

export type AdminProduct = {
  id: string;
  title: string;
  handle: string;
  status: string;
  thumbnail?: string | null;
  metadata?: Record<string, unknown> | null;
  variants?: { prices?: { currency_code: string; amount: number }[] | null }[] | null;
};

export type Ingredient = { name: string; amount: string; rda: string };

const text = (value: unknown) => (typeof value === "string" ? value : "");
const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const list = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const isIngredient = (value: unknown): value is Ingredient => {
  const row = value as Partial<Ingredient> | null;
  return typeof row?.name === "string" && typeof row.amount === "string" && typeof row.rda === "string";
};

// Thumbnails are stored as paths such as /products/name.webp, which the storefront serves.
// The admin is on another origin, so the storefront address is put in front of a path.
export function imageUrl(thumbnail: string | null | undefined, storefront = "") {
  if (!thumbnail) return "";
  if (/^https?:\/\//.test(thumbnail)) return thumbnail;
  return `${storefront.replace(/\/+$/, "")}${thumbnail.startsWith("/") ? "" : "/"}${thumbnail}`;
}

export function toRow(product: AdminProduct, storefront = "") {
  const data = product.metadata ?? {};
  const rupees = product.variants?.[0]?.prices?.find((price) => price.currency_code === "inr");
  return {
    id: product.id,
    slug: product.handle,
    name: product.title,
    status: product.status,
    image: imageUrl(product.thumbnail, storefront),
    position: number(data.position) ?? Number.MAX_SAFE_INTEGER,
    tagline: text(data.tagline),
    category: text(data.category),
    type: text(data.type),
    format: text(data.format),
    pack: text(data.pack),
    priceInr: number(rupees?.amount),
    mrpInr: number(data.mrpInr),
    packClaims: list(data.packClaims),
    benefits: list(data.benefits),
    composition: Array.isArray(data.composition) ? data.composition.filter(isIngredient) : [],
    ingredients: text(data.ingredients),
    dosage: text(data.dosage),
    precautions: text(data.precautions),
    // Only an explicit false means no review note is recorded. That is not an approval.
    review: data.review_open === false ? ("no-note" as const) : data.review_open === true ? ("open" as const) : ("unknown" as const),
  };
}

export type Row = ReturnType<typeof toRow>;

export type Filter = "all" | "no-price" | "no-precaution" | "review";

const matches: Record<Filter, (row: Row) => boolean> = {
  all: () => true,
  "no-price": (row) => row.priceInr === null,
  "no-precaution": (row) => row.precautions.trim() === "",
  review: (row) => row.review !== "no-note",
};

export function filterRows(rows: Row[], search: string, filter: Filter) {
  const term = search.trim().toLowerCase();
  return rows
    .filter(matches[filter])
    .filter((row) => !term || `${row.name} ${row.category}`.toLowerCase().includes(term))
    .sort((a, b) => a.position - b.position);
}
