import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin-nav";

export const metadata: Metadata = {
  title: "Admin | Loja do Paulão",
  description: "Painel administrativo para gestão de pedidos, produtos e clientes.",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/admin/login");
  }

  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
