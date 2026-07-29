import { MercadoPagoConfig, Payment } from "mercadopago";

export function isMercadoPagoConfigured() {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

let client: MercadoPagoConfig | null = null;

function getClient() {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado");
  }
  if (!client) {
    client = new MercadoPagoConfig({ accessToken });
  }
  return client;
}

export function getPaymentClient() {
  return new Payment(getClient());
}
