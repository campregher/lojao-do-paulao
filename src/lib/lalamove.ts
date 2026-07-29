import { createHmac, randomUUID } from "crypto";

const MARKET = "BR";

export function isLalamoveConfigured() {
  return Boolean(process.env.LALAMOVE_API_KEY && process.env.LALAMOVE_API_SECRET);
}

export function getLalamoveBaseUrl() {
  return process.env.LALAMOVE_ENV === "production"
    ? "https://rest.lalamove.com/v3"
    : "https://rest.sandbox.lalamove.com/v3";
}

function sign(timestamp: number, method: string, path: string, body: string) {
  const raw = `${timestamp}\r\n${method}\r\n${path}\r\n\r\n${body}`;
  return createHmac("sha256", process.env.LALAMOVE_API_SECRET ?? "").update(raw).digest("hex");
}

// Assina e envia uma requisição autenticada à API da Lalamove.
// `path` deve ser o caminho relativo (ex: "/quotations"), sem o prefixo /v3.
export async function lalamoveRequest(method: "GET" | "POST", path: string, body?: unknown) {
  const timestamp = Date.now();
  const bodyString = body ? JSON.stringify(body) : "";
  const fullPath = `/v3${path}`;
  const signature = sign(timestamp, method, fullPath, bodyString);
  const token = `${process.env.LALAMOVE_API_KEY}:${timestamp}:${signature}`;

  return fetch(`${getLalamoveBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `hmac ${token}`,
      Market: MARKET,
      "Request-ID": randomUUID(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: bodyString || undefined,
  });
}
