import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Checkout | Loja do Paulão",
  description: "Finalize sua compra com pagamento seguro via Mercado Pago.",
};

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  return children;
}
