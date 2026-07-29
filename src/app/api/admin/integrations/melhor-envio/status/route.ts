import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { isMelhorEnvioAppConfigured, isMelhorEnvioConnected } from "@/lib/melhor-envio";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  return NextResponse.json({
    appConfigured: isMelhorEnvioAppConfigured(),
    connected: await isMelhorEnvioConnected(),
  });
}
