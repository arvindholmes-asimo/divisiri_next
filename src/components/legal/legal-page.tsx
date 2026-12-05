import type { ReactNode } from "react";
import { TODO } from "@/lib/business";

/** Shown under every legal page title. Update it whenever the text changes. */
export const LEGAL_UPDATED = "6 December 2026";

/** Prints a business detail. One still marked as to be filled is highlighted so it cannot be missed. */
export function Fill({ value }: Readonly<{ value: string }>) {
  return value === TODO ? <mark className="bg-notice px-1 text-notice-ink">{value}</mark> : <>{value}</>;
}

export function LegalPage({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-ink-2">Last updated: {LEGAL_UPDATED}</p>
      <div className="mt-8 space-y-8 leading-relaxed text-ink-2">{children}</div>
    </main>
  );
}

export function Section({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items }: Readonly<{ items: ReactNode[] }>) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
