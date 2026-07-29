"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Mail, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  emailChangeRequestSchema,
  profileSchema,
  type ProfileFormValues,
} from "@/lib/validations/profile";

type Profile = {
  name: string;
  email: string;
  phone: string;
  documentType: string;
  document: string;
};

async function fetchProfile(): Promise<Profile> {
  const response = await fetch("/api/user");
  if (!response.ok) throw new Error("Erro ao carregar perfil");
  const data = await response.json();
  return data.user;
}

const inputClass =
  "w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand";

export function ProfileEditor() {
  const { update: updateSession } = useSession();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (profile) {
      reset({ name: profile.name, phone: profile.phone });
    }
  }, [profile, reset]);

  const saveMutation = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      const response = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao salvar perfil");
      }
      return response.json();
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(["profile"], data.user);
      await updateSession({ name: data.user.name });
      setIsEditing(false);
    },
    onError: (error: Error) => setFormError(error.message),
  });

  const onSubmit = (values: ProfileFormValues) => {
    setFormError("");
    saveMutation.mutate(values);
  };

  const cancelEdit = () => {
    if (profile) reset({ name: profile.name, phone: profile.phone });
    setFormError("");
    setIsEditing(false);
  };

  if (isLoading || !profile) {
    return <p className="py-8 text-center text-sm text-zinc-600">Carregando perfil...</p>;
  }

  return (
    <div className="space-y-6">
      <EmailChangeSection currentEmail={profile.email} />

      {isEditing ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-zinc-700">Nome completo</label>
            <input {...register("name")} className={inputClass} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-zinc-700">Telefone / Celular</label>
            <input {...register("phone")} placeholder="(11) 98765-4321" className={inputClass} />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={isSubmitting || saveMutation.isPending}>
              {saveMutation.isPending ? "Salvando..." : "Salvar alterações"}
            </Button>
            <Button type="button" variant="outline" onClick={cancelEdit}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-zinc-500">Telefone / Celular</p>
              <p className="mt-1 font-semibold text-zinc-900">{profile.phone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-zinc-500">Tipo de Documento</p>
              <p className="mt-1 font-semibold text-zinc-900">{profile.documentType === "cpf" ? "CPF" : "CNPJ"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-zinc-500">Documento</p>
              <p className="mt-1 font-semibold text-zinc-900">{profile.document}</p>
            </div>
          </div>

          <Button className="w-full" onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Editar Perfil
          </Button>
        </div>
      )}
    </div>
  );
}

function EmailChangeSection({ currentEmail }: { currentEmail: string }) {
  const [isChanging, setIsChanging] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ message: string; devConfirmUrl?: string } | null>(null);

  const changeMutation = useMutation({
    mutationFn: async (email: string) => {
      const parsed = emailChangeRequestSchema.safeParse({ newEmail: email });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "E-mail inválido");
      }
      const response = await fetch("/api/user/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao solicitar troca de e-mail");
      }
      return data;
    },
    onSuccess: (data) => {
      setResult(data);
      setError("");
    },
    onError: (err: Error) => setError(err.message),
  });

  if (result) {
    return (
      <div className="flex gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-600" />
        <div className="text-sm text-green-700">
          <p>{result.message}</p>
          {result.devConfirmUrl && (
            <p className="mt-2">
              <span className="font-semibold">Modo dev (SMTP não configurado):</span>{" "}
              <a href={result.devConfirmUrl} className="underline">
                confirmar troca de e-mail
              </a>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-zinc-500">Email</p>
          <p className="mt-1 font-semibold text-zinc-900">{currentEmail}</p>
        </div>
        {!isChanging && (
          <button
            type="button"
            onClick={() => setIsChanging(true)}
            className="flex items-center gap-1 text-sm font-semibold text-amber-700 hover:text-amber-800"
          >
            <Mail className="h-4 w-4" /> Alterar
          </button>
        )}
      </div>

      {isChanging && (
        <div className="mt-4 space-y-3">
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="novo@email.com"
            className={inputClass}
          />
          {error && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}
          <p className="text-xs text-zinc-500">
            Enviaremos um link de confirmação para o novo e-mail antes de aplicar a troca.
          </p>
          <div className="flex gap-3">
            <Button
              type="button"
              size="sm"
              disabled={changeMutation.isPending}
              onClick={() => {
                setError("");
                changeMutation.mutate(newEmail);
              }}
            >
              {changeMutation.isPending ? "Enviando..." : "Enviar confirmação"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setIsChanging(false);
                setNewEmail("");
                setError("");
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
