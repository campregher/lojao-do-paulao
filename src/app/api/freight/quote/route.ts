import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { quoteFreight } from "@/lib/freight/gateway";

const schema = z.object({
  items: z.array(z.object({ productId: z.number(), quantity: z.number().int().positive() })).min(1),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, "CEP inválido"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
    }

    const result = await quoteFreight({
      items: parsed.data.items,
      destinationCep: parsed.data.cep.replace(/\D/g, ""),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Freight quote error:", error);
    return NextResponse.json({ error: "Erro ao calcular o frete" }, { status: 500 });
  }
}
