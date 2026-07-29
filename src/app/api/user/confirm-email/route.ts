import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emailChangeConfirmSchema } from "@/lib/validations/profile";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = emailChangeConfirmSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Link inválido" }, { status: 400 });
  }

  const hashedToken = createHash("sha256").update(parsed.data.token).digest("hex");

  const changeRequest = await prisma.emailChangeRequest.findUnique({ where: { token: hashedToken } });

  if (!changeRequest || changeRequest.expires < new Date()) {
    return NextResponse.json({ error: "Link de confirmação inválido ou expirado" }, { status: 400 });
  }

  const alreadyTaken = await prisma.user.findUnique({ where: { email: changeRequest.newEmail } });
  if (alreadyTaken) {
    await prisma.emailChangeRequest.delete({ where: { id: changeRequest.id } });
    return NextResponse.json({ error: "Este e-mail já está em uso" }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: changeRequest.userId },
    data: { email: changeRequest.newEmail },
    select: { email: true },
  });

  await prisma.emailChangeRequest.delete({ where: { id: changeRequest.id } });

  return NextResponse.json({ message: "E-mail atualizado com sucesso", email: user.email });
}
