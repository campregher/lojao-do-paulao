"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { leadSchema, type LeadFormValues } from "@/lib/validations/lead";

const TEXT_FIELDS = ["name", "company", "email", "phone", "message"] as const;

function fieldClass(hasError?: boolean) {
  return `w-full rounded-2xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 ${
    hasError
      ? "border-red-400 focus:ring-red-400"
      : "border-zinc-200 focus:ring-brand"
  }`;
}

export function WholesaleLeadForm({ productName }: { productName?: string }) {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");

  const formRef = useRef<HTMLFormElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { productName },
  });

  const hasErrors = Object.keys(errors).length > 0;

  // Preenchimento automático do navegador (autofill) às vezes não dispara o evento que o
  // react-hook-form escuta — o campo aparece preenchido na tela, mas a validação ainda vê
  // vazio. Antes de validar, resincroniza a partir do DOM de verdade (FormData).
  const syncAutofillValues = () => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    for (const field of TEXT_FIELDS) {
      const value = data.get(field);
      if (typeof value === "string") setValue(field, value, { shouldValidate: false });
    }
  };

  const onSubmit = async (values: LeadFormValues) => {
    setFormError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao enviar contato");
      }
      setSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Erro ao enviar contato");
    }
  };

  if (sent) {
    return (
      <div className="flex gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-600" />
        <div className="text-sm text-green-700">
          <p className="font-semibold">Recebemos sua mensagem!</p>
          <p>Nosso time comercial entra em contato por e-mail ou WhatsApp em breve.</p>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        syncAutofillValues();
        void handleSubmit(onSubmit)(event);
      }}
      className="space-y-4"
    >
      <input type="hidden" {...register("productName")} />
      {/* Honeypot: invisível pra gente, atrativo pra bot de formulário */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
        {...register("website")}
      />

      {productName && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          Interesse em: {productName}
        </p>
      )}

      {isSubmitted && hasErrors && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          Corrija os campos destacados abaixo antes de enviar.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-700">Nome</label>
          <input
            {...register("name")}
            placeholder="Seu nome"
            autoComplete="name"
            className={fieldClass(!!errors.name)}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-700">Empresa (opcional)</label>
          <input
            {...register("company")}
            placeholder="Nome da empresa"
            autoComplete="organization"
            className={fieldClass()}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-700">E-mail</label>
          <input
            {...register("email")}
            type="email"
            placeholder="seu@email.com"
            autoComplete="email"
            className={fieldClass(!!errors.email)}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-700">WhatsApp</label>
          <input
            {...register("phone")}
            placeholder="(11) 98765-4321"
            autoComplete="tel"
            className={fieldClass(!!errors.phone)}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-zinc-700">Mensagem (opcional)</label>
        <textarea
          {...register("message")}
          rows={3}
          placeholder="Conte pra gente a quantidade e a frequência que precisa"
          className={fieldClass()}
        />
      </div>

      {formError && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {formError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <Send className="mr-2 h-4 w-4" />
        {isSubmitting ? "Enviando..." : "Solicitar orçamento"}
      </Button>
    </form>
  );
}
