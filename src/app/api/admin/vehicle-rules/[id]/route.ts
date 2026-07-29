import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { vehicleRuleUpdateSchema } from "@/lib/validations/logistics-config";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = vehicleRuleUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const vehicleRule = await prisma.vehicleRule.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ vehicleRule });
}
