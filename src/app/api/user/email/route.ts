import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { emailChangeRequestSchema } from "@/lib/validations/profile";
import { sendEmailChangeConfirmation } from "@/lib/email";
import { getBaseUrl } from "@/lib/utils";

const TOKEN_TTL_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  const session = await getSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = emailChangeRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "E-mail inválido" }, { status: 400 });
  }

  const { newEmail } = parsed.data;

  if (newEmail === session.user.email) {
    return NextResponse.json({ error: "Este já é o seu e-mail atual" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: newEmail } });
  if (existing) {
    return NextResponse.json({ error: "Este e-mail já está em uso" }, { status: 400 });
  }

  const rawToken = randomBytes(32).toString("hex");
  const hashedToken = createHash("sha256").update(rawToken).digest("hex");

  await prisma.emailChangeRequest.deleteMany({ where: { userId: session.user.id } });
  await prisma.emailChangeRequest.create({
    data: {
      userId: session.user.id,
      newEmail,
      token: hashedToken,
      expires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });

  const genericResponse = {
    message: `Enviamos um link de confirmação para ${newEmail}. Clique nele para concluir a troca.`,
  };

  const confirmPath = `/confirmar-email/${rawToken}`;
  const result = await sendEmailChangeConfirmation(newEmail, `${getBaseUrl()}${confirmPath}`);

  // Sem RESEND_API_KEY configurada ainda: devolvemos o link para testes manuais.
  if (!result.sent) {
    return NextResponse.json({ ...genericResponse, devConfirmUrl: confirmPath });
  }

  return NextResponse.json(genericResponse);
}
