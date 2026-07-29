export type Coordinates = { lat: number; lng: number };

// Cache em memória do processo — evita geocodificar o mesmo CEP repetidamente
// (principalmente o CEP de origem da loja, consultado em toda cotação Lalamove).
const cache = new Map<string, Coordinates | null>();

export async function geocodeCep(cep: string): Promise<Coordinates | null> {
  const cleanCep = cep.replace(/\D/g, "");

  if (cache.has(cleanCep)) {
    return cache.get(cleanCep) ?? null;
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    console.warn("[geocoding] GOOGLE_MAPS_API_KEY não configurada.");
    return null;
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", `${cleanCep}, Brasil`);
  url.searchParams.set("region", "br");
  url.searchParams.set("key", apiKey);

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      console.error("[geocoding] Erro HTTP", response.status);
      cache.set(cleanCep, null);
      return null;
    }

    const data = await response.json();

    if (data.status !== "OK" || !data.results?.[0]) {
      console.error("[geocoding] Sem resultado para CEP", cleanCep, "status:", data.status);
      cache.set(cleanCep, null);
      return null;
    }

    const location = data.results[0].geometry.location;
    const coords: Coordinates = { lat: location.lat, lng: location.lng };
    cache.set(cleanCep, coords);
    return coords;
  } catch (error) {
    console.error("[geocoding] Erro na requisição:", error);
    return null;
  }
}
