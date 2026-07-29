import { prisma } from "@/lib/prisma";

export type VehicleSuggestion = {
  vehicleType: string;
  label: string;
};

export async function suggestVehicle(totalBoxes: number): Promise<VehicleSuggestion | null> {
  const rules = await prisma.vehicleRule.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const match = rules.find(
    (rule) => totalBoxes >= rule.minQuantity && (rule.maxQuantity === null || totalBoxes <= rule.maxQuantity),
  );

  return match ? { vehicleType: match.vehicleType, label: match.label } : null;
}
