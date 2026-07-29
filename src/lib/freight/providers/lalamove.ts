import { geocodeCep } from "@/lib/geocoding";
import { isLalamoveConfigured, lalamoveRequest } from "@/lib/lalamove";
import { suggestVehicle } from "../vehicle-rules";
import type { FreightProvider, FreightQuoteOption, FreightQuoteParams } from "../types";

// Os códigos de serviceType variam por cidade/mercado na Lalamove (ver "Get City Endpoint"
// na documentação deles). Estes são os mais prováveis pro mercado BR — se algum não bater,
// o erro fica registrado no log e cai graciosamente para [] (MANUAL_QUOTE).
const VEHICLE_TYPE_TO_SERVICE: Record<string, string> = {
  moto: "MOTORCYCLE",
  utilitario: "CAR",
  fiorino: "VAN",
  van: "VAN",
  van_grande: "VAN",
  caminhao: "TRUCK",
};

export class LalamoveProvider implements FreightProvider {
  key = "lalamove";
  name = "Lalamove";

  isConfigured() {
    return isLalamoveConfigured() && Boolean(process.env.GOOGLE_MAPS_API_KEY) && Boolean(process.env.STORE_ORIGIN_CEP);
  }

  async quote(params: FreightQuoteParams): Promise<FreightQuoteOption[]> {
    if (!this.isConfigured()) {
      console.warn(
        "[freight] LalamoveProvider não configurado (faltam LALAMOVE_API_KEY/SECRET, GOOGLE_MAPS_API_KEY ou STORE_ORIGIN_CEP).",
      );
      return [];
    }

    const vehicle = await suggestVehicle(params.totalBoxes);
    if (!vehicle) return [];

    const serviceType = VEHICLE_TYPE_TO_SERVICE[vehicle.vehicleType];
    if (!serviceType) {
      console.warn(`[freight] LalamoveProvider: sem serviceType mapeado para "${vehicle.vehicleType}".`);
      return [];
    }

    const originCep = process.env.STORE_ORIGIN_CEP ?? "";
    const [origin, destination] = await Promise.all([
      geocodeCep(originCep),
      geocodeCep(params.destinationCep),
    ]);

    if (!origin || !destination) {
      console.warn("[freight] LalamoveProvider: não foi possível geocodificar origem/destino.");
      return [];
    }

    try {
      const response = await lalamoveRequest("POST", "/quotations", {
        data: {
          serviceType,
          language: "pt_BR",
          stops: [
            {
              coordinates: { lat: String(origin.lat), lng: String(origin.lng) },
              address: `CEP ${originCep}`,
            },
            {
              coordinates: { lat: String(destination.lat), lng: String(destination.lng) },
              address: `CEP ${params.destinationCep}`,
            },
          ],
        },
      });

      if (!response.ok) {
        console.error("[freight] LalamoveProvider: erro HTTP", response.status, await response.text());
        return [];
      }

      const json = await response.json();
      const price = Number(json?.data?.priceBreakdown?.total);

      if (!price) {
        console.error("[freight] LalamoveProvider: resposta sem preço utilizável", JSON.stringify(json));
        return [];
      }

      return [
        {
          carrierKey: "lalamove",
          carrierName: "Lalamove",
          service: `${vehicle.label} — entrega no mesmo dia`,
          price,
          etaDays: 0,
          vehicleType: vehicle.vehicleType,
        },
      ];
    } catch (error) {
      console.error("[freight] LalamoveProvider: erro na chamada", error);
      return [];
    }
  }
}
