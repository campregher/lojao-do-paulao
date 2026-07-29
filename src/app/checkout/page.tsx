"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Banknote, CreditCard, MapPin, Plus, QrCode, ShieldCheck, Star, Truck } from "lucide-react";
import { Payment as PaymentBrick, initMercadoPago } from "@mercadopago/sdk-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/components/providers/cart-provider";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/validations/checkout";
import { formatCurrency } from "@/lib/pricing";
import { FreightSelector, optionKey, type FreightQuoteResponse } from "@/components/freight-selector";
import type { FreightQuoteOption } from "@/lib/freight/types";

const MERCADOPAGO_PUBLIC_KEY = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;

type BrickFormData = {
  token?: string;
  issuer_id?: string | number;
  payment_method_id: string;
  transaction_amount: number;
  installments?: number;
  payer: { email: string; identification?: { type: string; number: string } };
};

type SavedAddress = {
  id: string;
  type: "shipping" | "billing" | "both";
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  isDefault?: boolean;
};

async function fetchSavedAddresses(): Promise<SavedAddress[]> {
  const response = await fetch("/api/addresses");
  if (!response.ok) return [];
  const data = await response.json();
  return data.addresses;
}

type CustomerProfile = {
  name: string;
  email: string;
  phone: string;
  documentType: string;
  document: string;
};

async function fetchProfile(): Promise<CustomerProfile | null> {
  const response = await fetch("/api/user");
  if (!response.ok) return null;
  const data = await response.json();
  return data.user;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotal, clear } = useCart();
  const [submitError, setSubmitError] = useState("");
  const [addressMode, setAddressMode] = useState<"saved" | "manual">("manual");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [freightResult, setFreightResult] = useState<FreightQuoteResponse | null>(null);
  const [selectedFreightOption, setSelectedFreightOption] = useState<FreightQuoteOption | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<CheckoutFormValues | null>(null);

  useEffect(() => {
    if (MERCADOPAGO_PUBLIC_KEY) {
      initMercadoPago(MERCADOPAGO_PUBLIC_KEY, { locale: "pt-BR" });
    }
  }, []);

  const { data: savedAddresses = [] } = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchSavedAddresses,
    enabled: !!session?.user,
  });

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    enabled: !!session?.user,
  });

  const shippingAddresses = savedAddresses.filter((a) => a.type === "shipping" || a.type === "both");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: session?.user?.name ?? "",
      email: session?.user?.email ?? "",
      phone: "",
      documentType: "cpf",
      document: "",
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      paymentMethod: "pix",
      notes: "",
    },
  });

  const documentType = watch("documentType");
  const watchedCep = watch("cep");

  // Pré-preenche os dados do cliente já cadastrado (nome/e-mail já vinham da sessão,
  // mas telefone e CPF/CNPJ só existem no cadastro completo do usuário).
  useEffect(() => {
    if (!profile) return;
    setValue("name", profile.name, { shouldValidate: true });
    setValue("email", profile.email, { shouldValidate: true });
    setValue("phone", profile.phone, { shouldValidate: true });
    setValue("documentType", profile.documentType === "cnpj" ? "cnpj" : "cpf");
    setValue("document", profile.document, { shouldValidate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const applyAddress = (address: SavedAddress) => {
    setValue("cep", address.cep, { shouldValidate: true });
    setValue("street", address.street, { shouldValidate: true });
    setValue("number", address.number, { shouldValidate: true });
    setValue("complement", address.complement ?? "");
    setValue("neighborhood", address.neighborhood, { shouldValidate: true });
    setValue("city", address.city, { shouldValidate: true });
    setValue("state", address.state, { shouldValidate: true });
    setSelectedAddressId(address.id);
  };

  // Pré-seleciona o endereço padrão assim que a lista de endereços salvos chega.
  useEffect(() => {
    if (shippingAddresses.length === 0) return;
    setAddressMode("saved");
    const defaultAddress = shippingAddresses.find((a) => a.isDefault) ?? shippingAddresses[0];
    applyAddress(defaultAddress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAddresses.length]);

  const switchToManual = () => {
    setAddressMode("manual");
    setSelectedAddressId(null);
    setValue("cep", "");
    setValue("street", "");
    setValue("number", "");
    setValue("complement", "");
    setValue("neighborhood", "");
    setValue("city", "");
    setValue("state", "");
  };

  const cartItemsPayload = items.map((item) => ({ productId: item.productId, quantity: item.quantity }));

  const handleFreightResult = (result: FreightQuoteResponse | null) => {
    setFreightResult(result);
    setSelectedFreightOption(null);
    setPendingCheckout(null);
  };

  // Se o cliente voltar e trocar a opção de frete depois de já ter avançado pro
  // pagamento, o Brick (já inicializado com o valor antigo) ficaria desatualizado —
  // melhor mandar de volta pra etapa de dados.
  useEffect(() => {
    setPendingCheckout(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFreightOption?.carrierKey, selectedFreightOption?.service]);

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitError("");

    if (items.length === 0) {
      setSubmitError("Seu carrinho está vazio.");
      return;
    }

    if (!freightResult) {
      setSubmitError("Informe o CEP para calcularmos o frete.");
      return;
    }

    if (freightResult.strategy === "MANUAL_QUOTE") {
      try {
        const response = await fetch("/api/quote-requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartItemsPayload,
            cep: values.cep,
            street: values.street,
            number: values.number,
            complement: values.complement,
            neighborhood: values.neighborhood,
            city: values.city,
            state: values.state,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setSubmitError(data.error || "Erro ao solicitar cotação");
          return;
        }

        clear();
        router.push(`/cotacoes/${data.id}`);
      } catch (error) {
        console.error(error);
        setSubmitError("Erro ao solicitar cotação. Tente novamente.");
      }
      return;
    }

    if (!selectedFreightOption) {
      setSubmitError("Selecione uma opção de frete.");
      return;
    }

    // A cobrança em si acontece dentro do Payment Brick (abaixo) — aqui só
    // congelamos os dados do formulário e revelamos o Brick pra pagamento.
    setPendingCheckout(values);
  };

  const handleBrickSubmit = async ({ formData }: { formData: BrickFormData }) => {
    setSubmitError("");

    if (!pendingCheckout || !selectedFreightOption) {
      setSubmitError("Revise os dados do pedido antes de pagar.");
      throw new Error("missing checkout data");
    }

    let handledError = false;
    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: pendingCheckout,
          items: cartItemsPayload,
          freight: {
            carrierKey: selectedFreightOption.carrierKey,
            carrierName: selectedFreightOption.carrierName,
            service: selectedFreightOption.service,
            price: selectedFreightOption.price,
            vehicleType: selectedFreightOption.vehicleType,
          },
          payment: {
            token: formData.token,
            issuer_id: formData.issuer_id,
            payment_method_id: formData.payment_method_id,
            transaction_amount: formData.transaction_amount,
            installments: formData.installments,
            payer: {
              email: formData.payer.email,
              identification: formData.payer.identification,
            },
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        handledError = true;
        setSubmitError(data.error || "Erro ao processar o pagamento");
        throw new Error(data.error || "payment failed");
      }

      clear();
      router.push(`/pedido/${data.orderNumber}`);
    } catch (error) {
      if (!handledError) setSubmitError("Erro ao processar o pagamento. Tente novamente.");
      throw error;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Checkout</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Finalize seu pedido</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Dados do cliente</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <Field label="Nome" error={errors.name?.message}>
                <input {...register("name")} placeholder="Seu nome" className={inputClass} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <input {...register("email")} type="email" placeholder="seu@email.com" className={inputClass} />
              </Field>
              <Field label="Telefone" error={errors.phone?.message}>
                <input {...register("phone")} placeholder="(11) 99999-0000" className={inputClass} />
              </Field>
              <div className="grid grid-cols-[1fr_2fr] gap-3">
                <Field label="Tipo" error={undefined}>
                  <select {...register("documentType")} className={inputClass}>
                    <option value="cpf">CPF</option>
                    <option value="cnpj">CNPJ</option>
                  </select>
                </Field>
                <Field label={documentType === "cnpj" ? "CNPJ" : "CPF"} error={errors.document?.message}>
                  <input
                    {...register("document")}
                    placeholder={documentType === "cnpj" ? "00.000.000/0000-00" : "000.000.000-00"}
                    className={inputClass}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-amber-700" /> Endereço de entrega
              </CardTitle>
            </CardHeader>
            <CardContent>
              {addressMode === "saved" && shippingAddresses.length > 0 ? (
                <div className="space-y-3">
                  {shippingAddresses.map((address) => (
                    <label
                      key={address.id}
                      className="flex cursor-pointer items-start gap-3 rounded-2xl border border-zinc-200 p-4 has-[:checked]:border-brand has-[:checked]:bg-amber-50"
                    >
                      <input
                        type="radio"
                        name="saved-address"
                        className="mt-1 h-4 w-4 accent-brand"
                        checked={selectedAddressId === address.id}
                        onChange={() => applyAddress(address)}
                      />
                      <div className="text-sm text-zinc-700">
                        <p className="font-semibold text-zinc-900">
                          {address.street}, {address.number}
                          {address.complement ? ` - ${address.complement}` : ""}
                          {address.isDefault && (
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                              <Star className="h-3 w-3 fill-amber-700" /> Padrão
                            </span>
                          )}
                        </p>
                        <p>{address.neighborhood}</p>
                        <p>
                          {address.city}/{address.state} — CEP {address.cep}
                        </p>
                      </div>
                    </label>
                  ))}

                  <button
                    type="button"
                    onClick={switchToManual}
                    className="flex items-center gap-2 rounded-2xl border border-dashed border-zinc-300 p-3 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
                  >
                    <Plus className="h-4 w-4" /> Usar outro endereço
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {shippingAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAddressMode("saved")}
                      className="col-span-full text-left text-sm font-medium text-amber-700 hover:text-amber-800"
                    >
                      ← Usar um endereço salvo
                    </button>
                  )}
                  <Field label="CEP" error={errors.cep?.message}>
                    <input {...register("cep")} placeholder="00000-000" className={inputClass} />
                  </Field>
                  <Field label="Cidade" error={errors.city?.message}>
                    <input {...register("city")} placeholder="Sua cidade" className={inputClass} />
                  </Field>
                  <Field label="Endereço" error={errors.street?.message}>
                    <input {...register("street")} placeholder="Rua, Avenida" className={inputClass} />
                  </Field>
                  <Field label="Número" error={errors.number?.message}>
                    <input {...register("number")} placeholder="123" className={inputClass} />
                  </Field>
                  <Field label="Complemento" error={undefined}>
                    <input {...register("complement")} placeholder="Apto, bloco (opcional)" className={inputClass} />
                  </Field>
                  <Field label="Bairro" error={errors.neighborhood?.message}>
                    <input {...register("neighborhood")} placeholder="Seu bairro" className={inputClass} />
                  </Field>
                  <Field label="Estado (UF)" error={errors.state?.message}>
                    <input {...register("state")} placeholder="SP" maxLength={2} className={inputClass} />
                  </Field>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-amber-700" /> Frete
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FreightSelector
                items={cartItemsPayload}
                cep={watchedCep}
                selectedOptionKey={selectedFreightOption ? optionKey(selectedFreightOption) : null}
                onSelectOption={setSelectedFreightOption}
                onResult={handleFreightResult}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pagamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!MERCADOPAGO_PUBLIC_KEY ? (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  Pagamento online ainda não configurado. Fale com o suporte para finalizar seu pedido.
                </div>
              ) : pendingCheckout && freightResult?.strategy === "AUTOMATIC" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPendingCheckout(null)}
                    className="text-sm font-medium text-amber-700 hover:text-amber-800"
                  >
                    ← Alterar dados do pedido
                  </button>
                  <PaymentBrick
                    key={watch("paymentMethod")}
                    initialization={{
                      amount: subtotal + (selectedFreightOption?.price ?? 0),
                      payer: {
                        email: pendingCheckout.email,
                        firstName: pendingCheckout.name.split(/\s+/)[0],
                        lastName: pendingCheckout.name.split(/\s+/).slice(1).join(" "),
                        identification: {
                          type: pendingCheckout.documentType === "cnpj" ? "CNPJ" : "CPF",
                          number: pendingCheckout.document.replace(/\D/g, ""),
                        },
                        address: {
                          zipCode: pendingCheckout.cep.replace(/\D/g, ""),
                          streetName: pendingCheckout.street,
                          streetNumber: pendingCheckout.number,
                          neighborhood: pendingCheckout.neighborhood,
                          city: pendingCheckout.city,
                          federalUnit: pendingCheckout.state,
                        },
                      },
                    }}
                    customization={{
                      paymentMethods:
                        watch("paymentMethod") === "pix"
                          ? { bankTransfer: "all" }
                          : watch("paymentMethod") === "boleto"
                            ? { ticket: "all" }
                            : { creditCard: "all" },
                    }}
                    locale="pt-BR"
                    onSubmit={handleBrickSubmit}
                    onError={(error) => {
                      console.error("Payment Brick error:", error);
                      setSubmitError("Erro no formulário de pagamento. Revise os dados e tente novamente.");
                    }}
                  />
                </>
              ) : (
                <>
                  <PaymentOption
                    icon={<QrCode className="h-5 w-5 text-amber-700" />}
                    label="PIX"
                    value="pix"
                    register={register}
                  />
                  <PaymentOption
                    icon={<CreditCard className="h-5 w-5 text-amber-700" />}
                    label="Cartão de crédito"
                    value="credit_card"
                    register={register}
                  />
                  <PaymentOption
                    icon={<Banknote className="h-5 w-5 text-amber-700" />}
                    label="Boleto"
                    value="boleto"
                    register={register}
                  />

                  <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-amber-700" /> Pedido registrado com validação e rastreio.
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">
                      {freightResult?.strategy === "MANUAL_QUOTE"
                        ? "Pagamento é combinado após aprovarmos sua cotação personalizada."
                        : "Clique em \"Continuar para pagamento\" para pagar com segurança via Mercado Pago."}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm text-zinc-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-zinc-600">
                <span>Frete</span>
                <span>
                  {freightResult?.strategy === "MANUAL_QUOTE"
                    ? "A combinar"
                    : selectedFreightOption
                      ? formatCurrency(selectedFreightOption.price)
                      : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-lg font-semibold text-zinc-900">
                <span>Total</span>
                <span>{formatCurrency(subtotal + (selectedFreightOption?.price ?? 0))}</span>
              </div>

              {submitError && (
                <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {submitError}
                </div>
              )}

              {!(pendingCheckout && freightResult?.strategy === "AUTOMATIC") && (
                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    isSubmitting ||
                    items.length === 0 ||
                    !freightResult ||
                    (freightResult.strategy === "AUTOMATIC" && (!selectedFreightOption || !MERCADOPAGO_PUBLIC_KEY))
                  }
                >
                  {isSubmitting
                    ? "Enviando..."
                    : freightResult?.strategy === "MANUAL_QUOTE"
                      ? "Solicitar orçamento personalizado"
                      : "Continuar para pagamento"}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function PaymentOption({
  icon,
  label,
  value,
  register,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  register: ReturnType<typeof useForm<CheckoutFormValues>>["register"];
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-200 p-4 has-[:checked]:border-brand has-[:checked]:bg-amber-50">
      <input type="radio" value={value} {...register("paymentMethod")} className="h-4 w-4 accent-brand" />
      {icon}
      {label}
    </label>
  );
}
