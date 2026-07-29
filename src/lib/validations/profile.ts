import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(3, "Informe o nome completo"),
  phone: z.string().min(10, "Informe um telefone válido"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const emailChangeRequestSchema = z.object({
  newEmail: z.string().email("E-mail inválido"),
});

export const emailChangeConfirmSchema = z.object({
  token: z.string().min(10),
});
