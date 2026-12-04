"use client";

import { MAX_QUANTITY } from "@/modules/checkout/cart-state";

// Greyed with aria-disabled while waiting, not disabled, so keyboard focus isn't lost.
const step =
  "size-11 shrink-0 rounded-control border border-muted text-lg font-semibold transition-colors duration-(--dur-short) ease-out hover:bg-paper-2 active:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-wait aria-disabled:opacity-60";

type Props = {
  name: string;
  quantity: number;
  // 0 lets the minus button remove the item. 1 stops it there.
  min: 0 | 1;
  // True until the server has given a new line its id.
  waiting: boolean;
  onChange: (quantity: number) => void;
  plusRef?: React.Ref<HTMLButtonElement>;
  className?: string;
};

export function QuantityStepper({ name, quantity, min, waiting, onChange, plusRef, className = "" }: Props) {
  const change = (next: number) => {
    if (!waiting) onChange(next);
  };

  return (
    // No gap on the narrowest phones, where a product card has little room.
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className={`flex items-center min-[360px]:gap-1 ${className}`}
    >
      <button
        type="button"
        className={step}
        disabled={quantity <= min}
        aria-disabled={waiting || undefined}
        onClick={() => change(quantity - 1)}
      >
        <span aria-hidden="true">−</span>
        <span className="sr-only">{quantity === 1 && min === 0 ? `Remove ${name}` : `One fewer ${name}`}</span>
      </button>
      <span className="min-w-4 flex-1 text-center font-semibold tabular-nums">{quantity}</span>
      <button
        ref={plusRef}
        type="button"
        className={step}
        disabled={quantity >= MAX_QUANTITY}
        aria-disabled={waiting || undefined}
        onClick={() => change(quantity + 1)}
      >
        <span aria-hidden="true">+</span>
        <span className="sr-only">One more {name}</span>
      </button>
    </div>
  );
}
