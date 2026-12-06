import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/account/auth-form";
import { getCustomer } from "@/modules/account/session";
import { safeNext } from "@/modules/account/validation";

export const metadata: Metadata = { title: "Sign in | DiviSiri Shop", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await getCustomer().catch(() => null)) redirect(next);
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl">Sign in</h1>
      <p className="mt-2 text-sm text-ink-2">
        An account is optional. You can still check out as a guest.
      </p>
      <AuthForm mode="login" next={next} />
    </main>
  );
}
