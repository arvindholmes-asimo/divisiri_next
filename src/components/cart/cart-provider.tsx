"use client";

// The one place the browser keeps cart state. The Medusa cart on the server is the truth:
// `cart` is its latest copy, sent again by the store layout after every change. While a
// change is on its way, useOptimistic shows the expected result, then drops that guess
// as soon as the server's copy arrives, whether the change worked or not.
import { createContext, startTransition, useContext, useOptimistic, useRef, useState } from "react";
import { addToCart, updateLine } from "@/modules/checkout/actions";
import {
  applyChange, cartMessages, type CartChange, type CartProblem, type CartResult, type CartView,
} from "@/modules/checkout/cart-state";

type Failure = { target: string; problem: CartProblem };

type CartStore = {
  cart: CartView;
  // True while any change, or the one for this product slug or line id, is on its way.
  isPending: (target?: string) => boolean;
  failureFor: (target: string) => string | null;
  failure: string | null;
  add: (product: { slug: string; name: string; unitPrice: number }) => void;
  setQuantity: (lineId: string, quantity: number) => void;
};

const CartContext = createContext<CartStore | null>(null);

export function useCart() {
  const store = useContext(CartContext);
  if (!store) throw new Error("useCart needs a CartProvider above it");
  return store;
}

export function CartProvider({ cart, children }: { cart: CartView; children: React.ReactNode }) {
  const [shown, guess] = useOptimistic(
    { cart, pending: [] as string[] },
    (state, update: { target: string; change: CartChange }) => ({
      cart: applyChange(state.cart, update.change),
      pending: [...state.pending, update.target],
    }),
  );
  const [failure, setFailure] = useState<Failure | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Products being added. A ref changes at once, so clicks that arrive before the
  // screen has redrawn can't add the same product twice.
  const adding = useRef(new Set<string>());

  function run(target: string, change: CartChange, send: () => Promise<CartResult>, done: string) {
    setFailure(null);
    setAnnouncement("");
    startTransition(async () => {
      guess({ target, change });
      // A rejected call means the request never got an answer, for example when offline.
      const result = await send().catch((): CartResult => ({ ok: false, problem: "server" }));
      // After an await, React needs a new transition to keep these updates together.
      startTransition(() => {
        if (result.ok) setAnnouncement(done);
        else setFailure({ target, problem: result.problem });
      });
    });
  }

  const store: CartStore = {
    cart: shown.cart,
    isPending: (target) => (target === undefined ? shown.pending.length > 0 : shown.pending.includes(target)),
    failureFor: (target) => (failure?.target === target ? cartMessages[failure.problem] : null),
    failure: failure ? cartMessages[failure.problem] : null,
    add: ({ slug, name, unitPrice }) => {
      if (adding.current.has(slug)) return;
      adding.current.add(slug);
      const send = () => addToCart(slug).finally(() => adding.current.delete(slug));
      run(slug, { type: "add", slug, name, unitPrice }, send, `${name} added to your cart.`);
    },
    setQuantity: (lineId, quantity) =>
      run(
        lineId,
        { type: "set", lineId, quantity },
        () => updateLine(lineId, quantity),
        quantity === 0 ? "Removed from your cart." : "Cart updated.",
      ),
  };

  return (
    <CartContext.Provider value={store}>
      {children}
      {/* Read out by screen readers. Errors are also shown next to the control. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </CartContext.Provider>
  );
}
