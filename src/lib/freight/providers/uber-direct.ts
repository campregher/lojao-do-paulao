import { lookupCep, type ViaCepResult } from "@/lib/viacep";
import { isUberDirectConfigured, uberDirectRequest } from "@/lib/uber-direct";
import { suggestVehicle } from "../vehicle-rules";
import type { FreightProvider, FreightQuoteOption, FreightQuoteParams } from "../types";

function buildAddressPayload(cep: string, address: ViaCepResult) {
  return JSON.stringify({
    street_address: [address.logradouro || address.bairro || "Endereço não informado", address.bairro],
    city: address.localidade,
    state: address.uf,
    zip_code: cep.replace(/\D/g, ""),
    country: "BR",
  });
}

export class UberDirectProvider implements FreightProvider {
  key = "uber_direct";
  name = "Uber Direct";

  isConfigured() {
    return isUberDirectConfigured() && Boolean(process.env.STORE_ORIGIN_CEP);
  }

  async quote(params: FreightQuoteParams): Promise<FreightQuoteOption[]> {
    if (!this.isConfigured()) {
      console.warn(
        "[freight] UberDirectProvider não configurado (faltam UBER_DIRECT_CLIENT_ID/SECRET/CUSTOMER_ID ou STORE_ORIGIN_CEP).",
      );
      return [];
    }

    const vehicle = await suggestVehicle(params.totalBoxes);
    if (!vehicle) return [];

    const originCep = process.env.STORE_ORIGIN_CEP ?? "";
    const [originAddress, destinationAddress] = await Promise.all([
      lookupCep(originCep),
      lookupCep(params.destinationCep),
    ]);

    if (!originAddress || !destinationAddress) {
      console.warn("[freight] UberDirectProvider: não foi possível resolver o CEP de origem/destino via ViaCEP.");
      return [];
    }

    try {
      const response = await uberDirectRequest("POST", "/delivery_quotes", {
        pickup_address: buildAddressPayload(originCep, originAddress),
        dropoff_address: buildAddressPayload(params.destinationCep, destinationAddress),
      });

      if (!response) return [];

      if (!response.ok) {
        console.error("[freight] UberDirectProvider: erro HTTP", response.status, await response.text());
        return [];
      }

      const data = await response.json();
      const feeCents = Number(data.fee);

      if (!feeCents) {
        console.error("[freight] UberDirectProvider: resposta sem fee utilizável:", JSON.stringify(data));
        return [];
      }

      return [
        {
          carrierKey: "uber_direct",
          carrierName: "Uber Direct",
          service: `${vehicle.label} — entrega no mesmo dia`,
          price: Number((feeCents / 100).toFixed(2)),
          etaDays: 0,
          vehicleType: vehicle.vehicleType,
        },
      ];
    } catch (error) {
      console.error("[freight] UberDirectProvider: erro na chamada", error);
      return [];
    }
  }
}
