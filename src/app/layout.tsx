import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { CartProvider } from "@/components/providers/cart-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Loja do Paulão | Caixas Plásticas Hortifruti para Atacado",
    template: "%s | Loja do Paulão",
  },
  description:
    "Caixas plásticas hortifruti de alta resistência para atacado, sob consulta. Fornecimento para mercados, distribuidoras, CEASA e restaurantes — fale por WhatsApp ou e-mail.",
  keywords: ["caixa plastica atacado", "hortifruti", "atacado", "distribuidora", "ceasa", "mercado"],
  openGraph: {
    title: "Loja do Paulão | Caixas Plásticas Hortifruti para Atacado",
    description: "Caixas plásticas resistentes para atacado, sob consulta — mercados, distribuidoras, CEASA e restaurantes.",
    type: "website",
    url: "https://lojadopaulao.com.br",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loja do Paulão | Atacado sob consulta",
    description: "Caixas plásticas hortifruti de alta resistência para atacado.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-zinc-900">
        <AuthSessionProvider>
          <QueryProvider>
            <CartProvider>
              <SiteShell>{children}</SiteShell>
            </CartProvider>
          </QueryProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
