import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const vehicleRules = await prisma.vehicleRule.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ vehicleRules });
}
