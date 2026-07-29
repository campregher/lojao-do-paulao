export type ViaCepResult = {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string; // cidade
  uf: string;
};

const cache = new Map<string, ViaCepResult | null>();

export async function lookupCep(cep: string): Promise<ViaCepResult | null> {
  const cleanCep = cep.replace(/\D/g, "");
  if (cleanCep.length !== 8) return null;

  if (cache.has(cleanCep)) {
    return cache.get(cleanCep) ?? null;
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    if (!response.ok) {
      cache.set(cleanCep, null);
      return null;
    }

    const data = await response.json();
    if (data.erro) {
      cache.set(cleanCep, null);
      return null;
    }

    const result: ViaCepResult = data;
    cache.set(cleanCep, result);
    return result;
  } catch (error) {
    console.error("[viacep] Erro na requisição:", error);
    return null;
  }
}
