import { BOX_SPEC, products } from "@/lib/data";

export type CubageResult = {
  totalBoxes: number;
  realWeightKg: number;
  cubicWeightKg: number;
  chargeableWeightKg: number;
};

// Divisor padrão usado pelas transportadoras brasileiras para peso cubado: cm³ / 6000 = kg.
const CUBAGE_DIVISOR = 6000;

export function calculateCartCubage(items: { productId: number; quantity: number }[]): CubageResult {
  let totalBoxes = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    totalBoxes += product.unitsPerPackage * item.quantity;
  }

  const realWeightKg = Number((totalBoxes * BOX_SPEC.weightKg).toFixed(2));
  const cubicWeightKg = Number(
    ((totalBoxes * (BOX_SPEC.heightCm * BOX_SPEC.widthCm * BOX_SPEC.lengthCm)) / CUBAGE_DIVISOR).toFixed(2),
  );
  const chargeableWeightKg = Math.max(realWeightKg, cubicWeightKg);

  return { totalBoxes, realWeightKg, cubicWeightKg, chargeableWeightKg };
}
