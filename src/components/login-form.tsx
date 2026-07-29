"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, AlertCircle, CheckCircle2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const cadastroSucesso = searchParams.get("cadastro") === "sucesso";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else if (result?.ok) {
        router.push("/minha-conta");
      }
    } catch (err) {
      setError("Erro ao fazer login");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn("google", { redirect: false });
    } catch (err) {
      setError("Erro ao fazer login com Google");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Login Card */}
      <Card>
        <CardHeader>
          <CardTitle>Acessar Conta</CardTitle>
          <p className="text-sm text-zinc-600 mt-1">Use seu email e senha para entrar</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {cadastroSucesso && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4 flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-700">
                <p className="font-semibold">Bem-vindo!</p>
                <p>Sua conta foi criada com sucesso. Faça login para continuar.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
                required
              />
            </div>

            <Button className="w-full" disabled={loading}>
              <LogIn className="mr-2 h-4 w-4" />
              {loading ? "Entrando..." : "Acessar conta"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-zinc-500">ou</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Entrar com Google
          </Button>

          <p className="text-sm text-zinc-500 text-center mt-4">
            Não tem conta?{" "}
            <Link href="/cadastro" className="text-amber-700 font-semibold hover:text-amber-800">
              Cadastrar
            </Link>
          </p>

          <p className="text-xs text-zinc-400 text-center mt-4">
            <Link href="/recuperar-senha" className="hover:text-zinc-600">
              Esqueceu a senha?
            </Link>
          </p>
        </CardContent>
      </Card>

      {/* Admin Card */}
      <Card>
        <CardHeader>
          <CardTitle>Acesso Administrativo</CardTitle>
          <p className="text-sm text-zinc-600 mt-1">Painel de controle Loja do Paulão</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-sm text-amber-900">
              O acesso administrativo é restrito. Use suas credenciais de admin ou solicite ao suporte.
            </p>
          </div>

          <Button asChild className="w-full" variant="outline">
            <Link href="/admin/login">
              Acessar Painel
            </Link>
          </Button>

          <div className="space-y-3 mt-6">
            <h4 className="font-semibold text-sm">Benefícios da Conta:</h4>
            <ul className="text-xs space-y-2 text-zinc-600">
              <li className="flex gap-2">
                <span className="text-amber-700">✓</span>
                Rastreamento de pedidos em tempo real
              </li>
              <li className="flex gap-2">
                <span className="text-amber-700">✓</span>
                Histórico de compras e faturas
              </li>
              <li className="flex gap-2">
                <span className="text-amber-700">✓</span>
                Múltiplos endereços de entrega
              </li>
              <li className="flex gap-2">
                <span className="text-amber-700">✓</span>
                Meios de pagamento salvos
              </li>
              <li className="flex gap-2">
                <span className="text-amber-700">✓</span>
                Descontos exclusivos para membros
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
