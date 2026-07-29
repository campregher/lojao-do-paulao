import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { getBaseUrl } from "@/lib/utils";

const schema = z.object({ email: z.string().email() });
const TOKEN_TTL_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "E-mail inválido" }, { status: 400 });
    }

    const { email } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    // Resposta genérica sempre igual, para não revelar se o e-mail existe na base.
    const genericResponse = {
      message: "Se o e-mail estiver cadastrado, enviaremos as instruções de redefinição de senha.",
    };

    if (!user) {
      return NextResponse.json(genericResponse);
    }

    const rawToken = randomBytes(32).toString("hex");
    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    await prisma.verificationToken.deleteMany({ where: { identifier: email } });
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashedToken,
        expires: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });

    const resetPath = `/redefinir-senha/${rawToken}?email=${encodeURIComponent(email)}`;
    const result = await sendPasswordResetEmail(email, `${getBaseUrl()}${resetPath}`);

    // Sem RESEND_API_KEY configurada ainda: devolvemos o link para testes manuais.
    if (!result.sent) {
      return NextResponse.json({ ...genericResponse, devResetUrl: resetPath });
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Erro ao processar solicitação" }, { status: 500 });
  }
}
