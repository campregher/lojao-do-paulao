import { z } from "zod";

export const carrierUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  marginPercent: z.number().min(0).max(100).optional(),
});

export const vehicleRuleUpdateSchema = z.object({
  minQuantity: z.number().int().positive().optional(),
  maxQuantity: z.number().int().positive().nullable().optional(),
  vehicleType: z.string().min(1).optional(),
  label: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});
