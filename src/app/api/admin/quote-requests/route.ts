import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const quoteRequests = await prisma.quoteRequest.findMany({
    include: { user: { select: { name: true, email: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ quoteRequests });
}
