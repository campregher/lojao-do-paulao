import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Página não encontrada</h1>
      <p className="mt-4 text-lg text-zinc-600">A página que você procura não existe ou foi movida.</p>
      <Button asChild className="mt-6">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao início
        </Link>
      </Button>
    </div>
  );
}
