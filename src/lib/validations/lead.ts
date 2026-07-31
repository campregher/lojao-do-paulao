import { z } from "zod";

export const leadSchema = z.object({
  name: z.string().min(2, "Informe seu nome"),
  company: z.string().optional(),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(8, "Informe um telefone/WhatsApp válido"),
  message: z.string().optional(),
  productName: z.string().optional(),
  // Campo invisível pro usuário real — se vier preenchido, é bot.
  website: z.string().max(0, "Falha na validação").optional(),
});

export type LeadFormValues = z.infer<typeof leadSchema>;

export const adminLeadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]),
});
