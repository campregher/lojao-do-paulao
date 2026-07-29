const TOKEN_URL = "https://auth.uber.com/oauth/v2/token";
const API_BASE = "https://api.uber.com/v1";

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isUberDirectConfigured() {
  return Boolean(
    process.env.UBER_DIRECT_CLIENT_ID && process.env.UBER_DIRECT_CLIENT_SECRET && process.env.UBER_DIRECT_CUSTOMER_ID,
  );
}

async function getAccessToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }

  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.UBER_DIRECT_CLIENT_ID ?? "",
        client_secret: process.env.UBER_DIRECT_CLIENT_SECRET ?? "",
        grant_type: "client_credentials",
        scope: "eats.deliveries",
      }).toString(),
    });

    if (!response.ok) {
      console.error("[uber-direct] Falha ao obter token:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
    return cachedToken.token;
  } catch (error) {
    console.error("[uber-direct] Erro na requisição de token:", error);
    return null;
  }
}

// `path` deve ser relativo, ex: "/delivery_quotes" (prefixo /v1/customers/{customer_id} é adicionado aqui).
export async function uberDirectRequest(method: "GET" | "POST", path: string, body?: unknown) {
  const token = await getAccessToken();
  if (!token) return null;

  return fetch(`${API_BASE}/customers/${process.env.UBER_DIRECT_CUSTOMER_ID}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}
