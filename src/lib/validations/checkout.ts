import { z } from "zod";
import { validateDocument } from "@/lib/document-validation";

export const checkoutSchema = z.object({
  name: z.string().min(3, "Informe o nome completo"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(10, "Informe um telefone válido"),
  documentType: z.enum(["cpf", "cnpj"]),
  document: z.string(),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, "CEP inválido"),
  street: z.string().min(3, "Informe o endereço"),
  number: z.string().min(1, "Informe o número"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Informe o bairro"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().length(2, "Use a sigla do estado (UF)"),
  paymentMethod: z.enum(["pix", "credit_card", "boleto"]),
  notes: z.string().optional(),
}).refine((data) => validateDocument(data.documentType, data.document), {
  message: "CPF/CNPJ inválido",
  path: ["document"],
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const orderFreightSchema = z.object({
  carrierKey: z.string().min(1),
  carrierName: z.string().min(1),
  service: z.string().min(1),
  price: z.number().nonnegative(),
  vehicleType: z.string().optional(),
});

export type OrderFreightValues = z.infer<typeof orderFreightSchema>;

export const createOrderSchema = z.object({
  customer: checkoutSchema,
  items: z
    .array(
      z.object({
        productId: z.number(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, "O carrinho está vazio"),
  freight: orderFreightSchema,
});

// Dados devolvidos pelo Payment Brick (@mercadopago/sdk-react) no onSubmit — variam por
// método: cartão manda token/issuer/installments, PIX e boleto não.
export const paymentBrickDataSchema = z.object({
  token: z.string().optional(),
  issuer_id: z.union([z.string(), z.number()]).optional(),
  payment_method_id: z.string().min(1),
  transaction_amount: z.number().positive(),
  installments: z.number().int().positive().optional(),
  payer: z.object({
    email: z.string().email(),
    identification: z
      .object({
        type: z.string(),
        number: z.string(),
      })
      .optional(),
  }),
});

export const createPaymentSchema = z.object({
  customer: checkoutSchema,
  items: z
    .array(
      z.object({
        productId: z.number(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, "O carrinho está vazio"),
  freight: orderFreightSchema,
  payment: paymentBrickDataSchema,
});
