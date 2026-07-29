"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CadastroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [documentType, setDocumentType] = useState<"cpf" | "cnpj">("cpf");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    document: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const formatDocument = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (documentType === "cpf") {
      return cleaned
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{2})$/, "$1-$2");
    } else {
      return cleaned
        .slice(0, 14)
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{2})$/, "$1-$2");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validations
    if (!formData.name || !formData.email || !formData.phone || !formData.document) {
      setError("Preencha todos os campos obrigatórios");
      return;
    }

    if (formData.password.length < 8) {
      setError("Senha deve ter no mínimo 8 caracteres");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          document: formData.document.replace(/\D/g, ""),
          documentType,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Erro ao criar conta");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login?cadastro=sucesso");
      }, 2000);
    } catch (err) {
      setError("Erro ao processar solicitação");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <p className="mt-2 text-sm text-zinc-600">
            Cadastre-se para acompanhar pedidos e acessar ofertas exclusivas
          </p>
        </CardHeader>

        <CardContent>
          {success && (
            <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-700">
                <p className="font-semibold">Conta criada com sucesso!</p>
                <p>Redirecionando para login...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Nome completo *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="João Silva"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
              />
            </div>

            {/* Document Type and Document */}
            <div className="grid gap-4 grid-cols-[1fr_2fr]">
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  Tipo *
                </label>
                <select
                  value={documentType}
                  onChange={(e) => {
                    setDocumentType(e.target.value as "cpf" | "cnpj");
                    setFormData((prev) => ({ ...prev, document: "" }));
                  }}
                  className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                  disabled={loading}
                >
                  <option value="cpf">CPF</option>
                  <option value="cnpj">CNPJ</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  {documentType === "cpf" ? "CPF" : "CNPJ"} *
                </label>
                <input
                  type="text"
                  name="document"
                  value={formData.document}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      document: formatDocument(e.target.value),
                    }));
                  }}
                  placeholder={documentType === "cpf" ? "000.000.000-00" : "00.000.000/0000-00"}
                  className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/\D/g, "");
                  const formatted = cleaned
                    .slice(0, 11)
                    .replace(/(\d{2})(\d)/, "($1) $2")
                    .replace(/(\d{4})(\d)/, "$1-$2");
                  setFormData((prev) => ({ ...prev, phone: formatted }));
                }}
                placeholder="(11) 98765-4321"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Senha *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-2xl border border-zinc-200 px-4 py-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-2">
                Confirmar Senha *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repita sua senha"
                className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                disabled={loading}
              />
            </div>

            {/* Submit Button */}
            <Button className="w-full mt-6" disabled={loading}>
              {loading ? "Criando conta..." : "Criar Conta"}
            </Button>

            {/* Login Link */}
            <p className="text-center text-sm text-zinc-600 mt-4">
              Já tem conta?{" "}
              <Link href="/login" className="text-amber-700 font-semibold hover:text-amber-800">
                Fazer login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-amber-700 mb-2">✓</div>
              <p className="text-sm font-semibold text-zinc-900">Compras Seguras</p>
              <p className="text-xs text-zinc-600 mt-1">Transações com Mercado Pago</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-amber-700 mb-2">📦</div>
              <p className="text-sm font-semibold text-zinc-900">Rastreamento</p>
              <p className="text-xs text-zinc-600 mt-1">Acompanhe seus pedidos</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-amber-700 mb-2">💰</div>
              <p className="text-sm font-semibold text-zinc-900">Descontos</p>
              <p className="text-xs text-zinc-600 mt-1">Ofertas exclusivas para membros</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
