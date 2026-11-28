"use client";

import { useActionState, useEffect, useRef } from "react";
import { saveDetails } from "@/modules/checkout/actions";
import type { DetailsField } from "@/modules/checkout/validation";
import { primaryButton } from "./styles";

type Field = {
  name: DetailsField;
  label: string;
  type?: string;
  autoComplete: string;
  inputMode?: "numeric";
  optional?: boolean;
};

const fields: Field[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel" },
  { name: "first_name", label: "First name", autoComplete: "given-name" },
  { name: "last_name", label: "Last name", autoComplete: "family-name" },
  { name: "address_1", label: "Address", autoComplete: "address-line1" },
  { name: "address_2", label: "Landmark or area (optional)", autoComplete: "address-line2", optional: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "province", label: "State", autoComplete: "address-level1" },
  { name: "postal_code", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric" },
];

export function CheckoutForm({ saved }: { saved: Record<string, string | null | undefined> }) {
  const [state, submit, saving] = useActionState(saveDetails, null);
  const form = useRef<HTMLFormElement>(null);

  // Takes the shopper to the first thing to fix.
  useEffect(() => {
    form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form ref={form} action={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
      {state && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm sm:col-span-2">
          {state.message}
        </p>
      )}
      {fields.map(({ name, label, optional, ...input }) => {
        const error = state?.errors[name];
        return (
          <div key={name} className={name.startsWith("address") ? "sm:col-span-2" : ""}>
            <label className="text-sm font-semibold">
              {label}
              <input
                {...input}
                name={name}
                required={!optional}
                maxLength={200}
                // React resets a form after its action runs. The reset restores this value,
                // so it must be what was just typed.
                defaultValue={state?.values[name] ?? saved[name] ?? ""}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${name}-error` : undefined}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal aria-invalid:border-red-700"
              />
            </label>
            {error && (
              <p id={`${name}-error`} className="mt-1 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className={primaryButton}>
          {saving ? "Saving…" : "Continue to payment"}
        </button>
      </div>
    </form>
  );
}
