import { calculateCartCubage } from "./cubage";
import { CorreiosProvider } from "./providers/correios";
import { MelhorEnvioProvider } from "./providers/melhor-envio";
import { UberDirectProvider } from "./providers/uber-direct";
import { isEligibleForCorreios, isWholesaleQuantity } from "./strategy";
import type { FreightProvider, FreightQuoteOption, FreightStrategyResult } from "./types";

const providers: FreightProvider[] = [new CorreiosProvider(), new UberDirectProvider(), new MelhorEnvioProvider()];

export type FreightQuoteResult = FreightStrategyResult & {
  totalBoxes: number;
  chargeableWeightKg: number;
};

export async function quoteFreight(params: {
  items: { productId: number; quantity: number }[];
  destinationCep: string;
}): Promise<FreightQuoteResult> {
  const cubage = calculateCartCubage(params.items);

  if (isWholesaleQuantity(cubage.totalBoxes)) {
    return {
      strategy: "MANUAL_QUOTE",
      reason: "Este pedido necessita de cotação personalizada devido ao volume da carga.",
      totalBoxes: cubage.totalBoxes,
      chargeableWeightKg: cubage.chargeableWeightKg,
    };
  }

  const applicableProviders = providers.filter((provider) => {
    if (provider.key === "correios") return isEligibleForCorreios(cubage.totalBoxes);
    return true; // uber_direct/melhor_envio: a própria API confirma se atende o CEP
  });

  const results = await Promise.all(
    applicableProviders
      .filter((provider) => provider.isConfigured())
      .map((provider) =>
        provider.quote({ ...cubage, destinationCep: params.destinationCep }).catch((error) => {
          console.error(`[freight] Erro no provider ${provider.key}:`, error);
          return [] as FreightQuoteOption[];
        }),
      ),
  );

  const options = results.flat();

  if (options.length === 0) {
    return {
      strategy: "MANUAL_QUOTE",
      reason: "Não encontramos frete automático para esse volume/região. Solicite uma cotação personalizada.",
      totalBoxes: cubage.totalBoxes,
      chargeableWeightKg: cubage.chargeableWeightKg,
    };
  }

  return {
    strategy: "AUTOMATIC",
    options: options.sort((a, b) => a.price - b.price),
    totalBoxes: cubage.totalBoxes,
    chargeableWeightKg: cubage.chargeableWeightKg,
  };
}
