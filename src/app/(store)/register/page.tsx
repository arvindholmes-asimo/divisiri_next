import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/account/auth-form";
import { getCustomer } from "@/modules/account/session";
import { safeNext } from "@/modules/account/validation";

export const metadata: Metadata = { title: "Create account | DiviSiri Shop", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await getCustomer().catch(() => null)) redirect(next);
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl">Create an account</h1>
      <p className="mt-2 text-sm text-ink-2">See your past orders in one place.</p>
      <AuthForm mode="register" next={next} />
    </main>
  );
}
