"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Status = "loading" | "success" | "error";

export default function ConfirmarEmailPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const { update: updateSession } = useSession();
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function confirm() {
      try {
        const response = await fetch("/api/user/confirm-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await response.json();

        if (cancelled) return;

        if (!response.ok) {
          setStatus("error");
          setMessage(data.error || "Erro ao confirmar e-mail");
          return;
        }

        setStatus("success");
        setMessage(data.message);
        await updateSession({ email: data.email });
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setStatus("error");
          setMessage("Erro ao confirmar e-mail");
        }
      }
    }

    confirm();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16 sm:px-6 lg:px-8">
      <Card className="w-full">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-zinc-900">
            <Mail className="h-5 w-5" />
          </div>
          <CardTitle>Confirmação de e-mail</CardTitle>
        </CardHeader>
        <CardContent>
          {status === "loading" && <p className="text-sm text-zinc-600">Confirmando...</p>}

          {status === "success" && (
            <div className="flex gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-600" />
              <p className="text-sm text-green-700">{message}</p>
            </div>
          )}

          {status === "error" && (
            <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
              <p className="text-sm text-red-700">{message}</p>
            </div>
          )}

          {status !== "loading" && (
            <Button asChild className="mt-6 w-full">
              <Link href="/minha-conta">Voltar para minha conta</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
