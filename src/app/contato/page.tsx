import { Mail, MapPin, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WholesaleLeadForm } from "@/components/wholesale-lead-form";
import { CONTACT_EMAIL, CONTACT_WHATSAPP_DISPLAY } from "@/lib/contact";

export const metadata = {
  title: "Contato",
  description: "Entre em contato com a Loja do Paulão para orçamento de atacado.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Contato</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Fale com nossa equipe</h1>
          <p className="mt-4 text-lg text-zinc-600">Atendimento comercial para compras em atacado.</p>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Solicitar orçamento</CardTitle>
            </CardHeader>
            <CardContent>
              <WholesaleLeadForm />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Canal de atendimento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-zinc-700">
            <div className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-amber-700" /> {CONTACT_WHATSAPP_DISPLAY}</div>
            <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-amber-700" /> {CONTACT_EMAIL}</div>
            <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-amber-700" /> São Paulo - SP</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
