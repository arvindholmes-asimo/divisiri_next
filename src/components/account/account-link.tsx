import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { getCustomer } from "@/modules/account/session";

// Header link: "Sign in" for visitors, "Account" for customers. If the account service
// can't be reached the page still loads and shows the visitor link.
export async function AccountLink() {
  const customer = await getCustomer().catch((reason: unknown) => {
    unstable_rethrow(reason);
    return null;
  });
  return (
    <Link
      href={customer ? "/account" : "/login"}
      className="inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-(--dur-short) ease-out hover:bg-paper-2 active:bg-paper-3"
    >
      {customer ? "Account" : "Sign in"}
    </Link>
  );
}
