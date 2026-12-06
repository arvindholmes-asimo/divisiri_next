"use client";

import { useEffect } from "react";
import { pushEcommerce, type AnalyticsItem } from "@/lib/analytics";

type Props = {
  event: "view_item" | "begin_checkout" | "purchase";
  items: AnalyticsItem[];
  value: number;
  shipping?: number;
  // Set for purchase. The same order is reported once per browser tab session.
  transactionId?: string;
};

// Sends one ecommerce event when the page it sits on is shown. Renders nothing.
export function TrackEvent({ event, items, value, shipping, transactionId }: Props) {
  useEffect(() => {
    if (transactionId) {
      const key = `purchase-sent-${transactionId}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    }
    pushEcommerce(event, { currency: "INR", value, items, transaction_id: transactionId, shipping });
    // The page is rendered fresh for each visit, so the event should fire once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
