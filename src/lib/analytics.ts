// Ecommerce events for Google Tag Manager. GA4 itself is configured inside the GTM
// container, so the shop only pushes events onto window.dataLayer.
export const GTM_ID = "GTM-5LZQXD8W";

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  // Rupees, as Medusa sends them.
  price: number;
  quantity: number;
};

type Ecommerce = {
  currency: "INR";
  value: number;
  items: AnalyticsItem[];
  transaction_id?: string;
  shipping?: number;
};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function pushEcommerce(event: "view_item" | "add_to_cart" | "begin_checkout" | "purchase", ecommerce: Ecommerce) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  // GA4 reads the latest ecommerce object, so the previous one is cleared first.
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ecommerce });
}

export const lineValue = (items: AnalyticsItem[]) =>
  Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
