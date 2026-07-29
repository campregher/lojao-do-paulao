import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Carrinho | Loja do Paulão",
  description: "Finalize sua compra de caixas plásticas hortifruti com pagamento seguro.",
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
