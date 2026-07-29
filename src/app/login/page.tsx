import { Suspense } from "react";
import { LoginFormContent } from "@/components/login-form";

export const metadata = {
  title: "Login | Loja do Paulão",
  description: "Acesse sua conta, recupere sua senha ou cadastre-se na Loja do Paulão.",
};

function LoginFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-center text-zinc-600">Carregando...</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Suspense fallback={<LoginFallback />}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
