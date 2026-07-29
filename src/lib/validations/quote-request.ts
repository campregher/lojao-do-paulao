import { z } from "zod";

export const quoteRequestSchema = z.object({
  items: z.array(z.object({ productId: z.number(), quantity: z.number().int().positive() })).min(1),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, "CEP inválido"),
  street: z.string().min(3, "Informe o endereço"),
  number: z.string().min(1, "Informe o número"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Informe o bairro"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().length(2, "Use a sigla do estado (UF)"),
});

export type QuoteRequestFormValues = z.infer<typeof quoteRequestSchema>;

export const adminQuoteUpdateSchema = z.object({
  adminFreightValue: z.number().positive().optional(),
  adminCarrierName: z.string().min(1).optional(),
  adminNotes: z.string().optional(),
  status: z.enum(["pending", "quoted", "sent", "approved", "rejected"]).optional(),
  sentViaWhatsapp: z.boolean().optional(),
});
