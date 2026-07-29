import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { exchangeAuthorizationCode } from "@/lib/melhor-envio";
import { getBaseUrl } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = request.cookies.get("melhor_envio_oauth_state")?.value;

  const redirectBase = `${getBaseUrl()}/admin/transportadoras`;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(`${redirectBase}?melhor_envio=erro_state`);
  }

  const token = await exchangeAuthorizationCode(code);

  const response = NextResponse.redirect(
    `${redirectBase}?melhor_envio=${token ? "conectado" : "erro_token"}`,
  );
  response.cookies.delete("melhor_envio_oauth_state");
  return response;
}
