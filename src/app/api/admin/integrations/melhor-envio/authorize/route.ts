import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { buildMelhorEnvioAuthorizationUrl, isMelhorEnvioAppConfigured } from "@/lib/melhor-envio";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  if (!isMelhorEnvioAppConfigured()) {
    return NextResponse.json(
      { error: "Configure MELHOR_ENVIO_CLIENT_ID e MELHOR_ENVIO_CLIENT_SECRET antes de conectar" },
      { status: 400 },
    );
  }

  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(buildMelhorEnvioAuthorizationUrl(state));
  response.cookies.set("melhor_envio_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return response;
}
