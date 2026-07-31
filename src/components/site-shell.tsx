"use client";

import Link from "next/link";
import { Menu, Truck, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode, useState } from "react";
import { SearchBar } from "@/components/search-bar";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { CONTACT_WHATSAPP, CONTACT_WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";

const navItems = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Produtos" },
  { href: "/quem-somos", label: "Quem Somos" },
  { href: "/blog", label: "Blog" },
  { href: "/contato", label: "Contato" },
];

const whatsappLink = buildWhatsAppLink(CONTACT_WHATSAPP, "Olá! Tenho interesse em caixas plásticas para atacado.");

export function SiteShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <img src="/logo.png" alt="Loja do Paulão" className="h-14 w-auto object-contain sm:h-16" />
            <span className="sr-only">Loja do Paulão</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-700 lg:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="transition hover:text-amber-700">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <SearchBar className="hidden w-56 md:block lg:w-72" />
            <Button size="sm" asChild className="hidden sm:inline-flex">
              <Link href={whatsappLink} target="_blank">
                <MessageCircle className="mr-2 h-4 w-4" />
                WhatsApp
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden">
            <SearchBar className="mb-3 md:hidden" />
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-amber-700"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={whatsappLink}
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
              >
                <MessageCircle className="h-4 w-4" /> Falar no WhatsApp
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main>{children}</main>

      <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-200">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <h3 className="mb-4 text-lg font-semibold text-brand">Loja do Paulão</h3>
            <p className="text-sm text-zinc-400">
              Caixas plásticas hortifruti resistentes para atacado — mercados, distribuidoras, CEASA e restaurantes.
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-semibold text-brand">Navegação</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/produtos" className="hover:text-white">Produtos</Link></li>
              <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
              <li><Link href="/contato" className="hover:text-white">Contato</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-semibold text-brand">Atendimento</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand" /> Entrega para todo o Brasil</li>
              <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-brand" /> {CONTACT_WHATSAPP_DISPLAY}</li>
              <li className="flex items-center gap-2 text-zinc-400">{CONTACT_EMAIL}</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
