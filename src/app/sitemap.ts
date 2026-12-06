import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";
import { listProducts } from "@/modules/catalog/queries";

// The catalogue is read per request, so builds need no database.
export const dynamic = "force-dynamic";

const pages = ["", "/shop", "/contact", "/privacy", "/terms", "/shipping", "/refunds", "/disclaimer"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getEnv().APP_URL.replace(/\/$/, "");
  const products = await listProducts();
  return [
    ...pages.map((path) => ({ url: `${base}${path}` })),
    ...products.map((product) => ({ url: `${base}/products/${product.slug}` })),
  ];
}
