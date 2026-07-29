import { prisma } from "@/lib/prisma";
import { getBaseUrl } from "@/lib/utils";

const PROVIDER_KEY = "melhor_envio";
const USER_AGENT = "Loja do Paulão (contato@lojadopaulao.com.br)";
const SCOPE = "shipping-calculate";

export function isMelhorEnvioAppConfigured() {
  return Boolean(process.env.MELHOR_ENVIO_CLIENT_ID && process.env.MELHOR_ENVIO_CLIENT_SECRET);
}

export function getMelhorEnvioBaseUrl() {
  return process.env.MELHOR_ENVIO_ENV === "production"
    ? "https://melhorenvio.com.br"
    : "https://sandbox.melhorenvio.com.br";
}

export function getMelhorEnvioRedirectUri() {
  return `${getBaseUrl()}/api/admin/integrations/melhor-envio/callback`;
}

export function buildMelhorEnvioAuthorizationUrl(state: string) {
  const url = new URL(`${getMelhorEnvioBaseUrl()}/oauth/authorize`);
  url.searchParams.set("client_id", process.env.MELHOR_ENVIO_CLIENT_ID ?? "");
  url.searchParams.set("redirect_uri", getMelhorEnvioRedirectUri());
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPE);
  url.searchParams.set("state", state);
  return url.toString();
}

type TokenResponse = {
  token_type: string;
  expires_in: number;
  access_token: string;
  refresh_token: string;
};

async function requestToken(body: Record<string, string>): Promise<TokenResponse | null> {
  try {
    const response = await fetch(`${getMelhorEnvioBaseUrl()}/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      body: new URLSearchParams(body).toString(),
    });

    if (!response.ok) {
      console.error("[melhor-envio] Falha ao obter token:", response.status, await response.text());
      return null;
    }

    return response.json();
  } catch (error) {
    console.error("[melhor-envio] Erro na requisição de token:", error);
    return null;
  }
}

export async function exchangeAuthorizationCode(code: string) {
  const token = await requestToken({
    grant_type: "authorization_code",
    client_id: process.env.MELHOR_ENVIO_CLIENT_ID ?? "",
    client_secret: process.env.MELHOR_ENVIO_CLIENT_SECRET ?? "",
    redirect_uri: getMelhorEnvioRedirectUri(),
    code,
  });

  if (!token) return null;

  await prisma.integrationToken.upsert({
    where: { provider: PROVIDER_KEY },
    update: {
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: new Date(Date.now() + token.expires_in * 1000),
    },
    create: {
      provider: PROVIDER_KEY,
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: new Date(Date.now() + token.expires_in * 1000),
    },
  });

  return token;
}

export async function isMelhorEnvioConnected() {
  const record = await prisma.integrationToken.findUnique({ where: { provider: PROVIDER_KEY } });
  return Boolean(record);
}

// Retorna um access_token válido, renovando via refresh_token quando necessário.
// null significa "ainda não conectado" ou "renovação falhou" — o provider trata isso
// como "sem cotação automática disponível", igual a não estar configurado.
export async function getValidMelhorEnvioAccessToken(): Promise<string | null> {
  const record = await prisma.integrationToken.findUnique({ where: { provider: PROVIDER_KEY } });
  if (!record) return null;

  const oneMinuteFromNow = new Date(Date.now() + 60_000);
  if (record.expiresAt > oneMinuteFromNow) {
    return record.accessToken;
  }

  const refreshed = await requestToken({
    grant_type: "refresh_token",
    client_id: process.env.MELHOR_ENVIO_CLIENT_ID ?? "",
    client_secret: process.env.MELHOR_ENVIO_CLIENT_SECRET ?? "",
    refresh_token: record.refreshToken,
  });

  if (!refreshed) {
    console.warn("[melhor-envio] Não foi possível renovar o token — reconexão manual necessária.");
    return null;
  }

  await prisma.integrationToken.update({
    where: { provider: PROVIDER_KEY },
    data: {
      accessToken: refreshed.access_token,
      refreshToken: refreshed.refresh_token,
      expiresAt: new Date(Date.now() + refreshed.expires_in * 1000),
    },
  });

  return refreshed.access_token;
}

export { USER_AGENT as MELHOR_ENVIO_USER_AGENT };
