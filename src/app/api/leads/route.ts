import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validations/lead";
import { sendAdminLeadNotification } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    if (parsed.data.website) {
      // Honeypot preenchido — provavelmente bot. Responde sucesso sem salvar nada.
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const { name, company, email, phone, message, productName } = parsed.data;

    const lead = await prisma.wholesaleLead.create({
      data: { name, company, email, phone, message, productName },
    });

    try {
      await sendAdminLeadNotification({ name, company, email, phone, message, productName });
    } catch (emailError) {
      console.error("Admin lead notification error:", emailError);
    }

    return NextResponse.json({ id: lead.id }, { status: 201 });
  } catch (error) {
    console.error("Create lead error:", error);
    return NextResponse.json({ error: "Erro ao enviar contato" }, { status: 500 });
  }
}
