// Regras de negócio centralizadas — mude aqui pra ajustar os limites do motor de decisão.
export const WHOLESALE_THRESHOLD_BOXES = 10;
export const CORREIOS_MAX_BOXES = 4;

export function isWholesaleQuantity(totalBoxes: number): boolean {
  return totalBoxes >= WHOLESALE_THRESHOLD_BOXES;
}

export function isEligibleForCorreios(totalBoxes: number): boolean {
  return totalBoxes <= CORREIOS_MAX_BOXES;
}
