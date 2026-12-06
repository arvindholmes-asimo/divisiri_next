"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { primaryButton } from "@/components/checkout/styles";
import { login, register } from "@/modules/account/actions";
import type { AuthField } from "@/modules/account/validation";

type Mode = "login" | "register";

type Field = { name: AuthField; label: string; type: string; autoComplete: string; hint?: string };

const fields: Record<Mode, Field[]> = {
  login: [
    { name: "email", label: "Email", type: "email", autoComplete: "username" },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
  ],
  register: [
    { name: "first_name", label: "First name", type: "text", autoComplete: "given-name" },
    { name: "last_name", label: "Last name", type: "text", autoComplete: "family-name" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
  ],
};

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const [state, submit, busy] = useActionState(mode === "login" ? login : register, null);
  const form = useRef<HTMLFormElement>(null);
  const [visible, setVisible] = useState(false);
  const link = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`;

  // Takes the shopper to the first thing to fix.
  useEffect(() => {
    if (state) form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form ref={form} action={submit} className="mt-6 space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state?.message && (
        <p role="alert" className="rounded-control border border-notice-edge bg-notice p-4 text-sm text-notice-ink">
          {state.message}
        </p>
      )}
      {fields[mode].map(({ name, label, hint, ...input }) => {
        const error = state?.errors[name];
        const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
        return (
          <div key={name}>
            <label className="text-sm font-semibold">
              {label}
              <input
                {...input}
                type={name === "password" && visible ? "text" : input.type}
                name={name}
                required
                maxLength={name === "password" ? 128 : 200}
                minLength={mode === "register" && name === "password" ? 8 : undefined}
                autoCapitalize="none"
                spellCheck={false}
                // React clears a form after its action runs, so what was typed is put back. Passwords never are.
                defaultValue={name === "password" ? "" : (state?.values[name] ?? "")}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className="mt-1 block min-h-12 w-full rounded-control border border-muted bg-paper px-3 py-2 font-normal aria-invalid:border-error"
              />
            </label>
            {hint && !error && (
              <p id={`${name}-hint`} className="mt-1 text-sm text-muted">
                {hint}
              </p>
            )}
            {error && (
              <p id={`${name}-error`} className="mt-1 text-sm text-error">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} className="size-4" />
        Show password
      </label>
      <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
        {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="text-sm text-ink-2">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link
          href={`${mode === "login" ? "/register" : "/login"}${link}`}
          className="font-semibold text-accent underline-offset-4 hover:underline"
        >
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
