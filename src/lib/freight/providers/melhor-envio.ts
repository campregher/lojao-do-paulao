import { BOX_SPEC } from "@/lib/data";
import { getMelhorEnvioBaseUrl, getValidMelhorEnvioAccessToken, isMelhorEnvioAppConfigured, MELHOR_ENVIO_USER_AGENT } from "@/lib/melhor-envio";
import type { FreightProvider, FreightQuoteOption, FreightQuoteParams } from "../types";

type CalculateResponseItem = {
  id?: number;
  name?: string;
  price?: string | number;
  delivery_time?: number;
  company?: { name?: string };
  error?: string;
};

export class MelhorEnvioProvider implements FreightProvider {
  key = "melhor_envio";
  name = "Melhor Envio";

  isConfigured() {
    return isMelhorEnvioAppConfigured() && Boolean(process.env.STORE_ORIGIN_CEP);
  }

  async quote(params: FreightQuoteParams): Promise<FreightQuoteOption[]> {
    if (!this.isConfigured()) {
      console.warn(
        "[freight] MelhorEnvioProvider não configurado (faltam MELHOR_ENVIO_CLIENT_ID/MELHOR_ENVIO_CLIENT_SECRET/STORE_ORIGIN_CEP).",
      );
      return [];
    }

    const accessToken = await getValidMelhorEnvioAccessToken();
    if (!accessToken) {
      console.warn("[freight] MelhorEnvioProvider: app ainda não conectado (falta autorizar em /admin/transportadoras).");
      return [];
    }

    try {
      const response = await fetch(`${getMelhorEnvioBaseUrl()}/api/v2/me/shipment/calculate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": MELHOR_ENVIO_USER_AGENT,
        },
        body: JSON.stringify({
          from: { postal_code: process.env.STORE_ORIGIN_CEP },
          to: { postal_code: params.destinationCep },
          products: [
            {
              id: "caixa52",
              width: BOX_SPEC.widthCm,
              height: BOX_SPEC.heightCm,
              length: BOX_SPEC.lengthCm,
              weight: BOX_SPEC.weightKg,
              insurance_value: 0,
              quantity: params.totalBoxes,
            },
          ],
        }),
      });

      if (!response.ok) {
        console.error("[freight] MelhorEnvioProvider: erro HTTP", response.status, await response.text());
        return [];
      }

      const data: CalculateResponseItem[] = await response.json();

      return data
        .filter((item) => !item.error && item.price)
        .map((item) => ({
          carrierKey: "melhor_envio",
          carrierName: item.company?.name ?? "Melhor Envio",
          service: item.name ?? "Envio",
          price: Number(item.price),
          etaDays: Number(item.delivery_time ?? 0),
        }));
    } catch (error) {
      console.error("[freight] MelhorEnvioProvider: erro na chamada", error);
      return [];
    }
  }
}
