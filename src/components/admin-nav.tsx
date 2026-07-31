"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { BarChart3, FileText, LogOut, Truck, Users, Wrench } from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/cotacoes", label: "Cotações", icon: FileText },
  { href: "/admin/transportadoras", label: "Transportadoras", icon: Truck },
  { href: "/admin/regras-frete", label: "Regras de Frete", icon: Wrench },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-zinc-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-brand text-amber-800"
                    : "border-transparent text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="flex items-center gap-2 whitespace-nowrap px-3 py-3 text-sm font-medium text-zinc-500 transition hover:text-red-600"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </nav>
    </div>
  );
}
