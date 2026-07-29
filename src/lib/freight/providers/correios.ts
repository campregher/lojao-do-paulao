import type { FreightProvider, FreightQuoteOption, FreightQuoteParams } from "../types";

export class CorreiosProvider implements FreightProvider {
  key = "correios";
  name = "Correios";

  isConfigured() {
    return Boolean(process.env.CORREIOS_API_USER && process.env.CORREIOS_API_ACCESS_CODE);
  }

  async quote(_params: FreightQuoteParams): Promise<FreightQuoteOption[]> {
    if (!this.isConfigured()) {
      console.warn("[freight] CorreiosProvider não configurado (faltam CORREIOS_API_USER/CORREIOS_API_ACCESS_CODE).");
      return [];
    }

    // TODO: chamada real à API de Preço e Prazo dos Correios quando as credenciais
    // estiverem configuradas. Usar params.chargeableWeightKg e params.destinationCep.
    return [];
  }
}
