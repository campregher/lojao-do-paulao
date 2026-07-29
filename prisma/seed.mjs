import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const vehicleRules = [
  { minQuantity: 1, maxQuantity: 1, vehicleType: "moto", label: "Moto", sortOrder: 1 },
  { minQuantity: 2, maxQuantity: 2, vehicleType: "utilitario", label: "Utilitário", sortOrder: 2 },
  { minQuantity: 3, maxQuantity: 5, vehicleType: "fiorino", label: "Fiorino", sortOrder: 3 },
  { minQuantity: 6, maxQuantity: 10, vehicleType: "van", label: "Van", sortOrder: 4 },
  { minQuantity: 11, maxQuantity: 20, vehicleType: "van_grande", label: "Van Grande", sortOrder: 5 },
  { minQuantity: 21, maxQuantity: null, vehicleType: "caminhao", label: "Caminhão", sortOrder: 6 },
];

for (const rule of vehicleRules) {
  const existing = await prisma.vehicleRule.findFirst({ where: { sortOrder: rule.sortOrder } });
  if (existing) {
    await prisma.vehicleRule.update({ where: { id: existing.id }, data: rule });
  } else {
    await prisma.vehicleRule.create({ data: rule });
  }
}
console.log(`Seeded ${vehicleRules.length} VehicleRule rows.`);

const carriers = [
  { key: "correios", name: "Correios" },
  { key: "lalamove", name: "Lalamove", isActive: false }, // pausada, substituída pelo Uber Direct
  { key: "melhor_envio", name: "Melhor Envio" },
  { key: "uber_direct", name: "Uber Direct" },
];

for (const carrier of carriers) {
  await prisma.carrier.upsert({
    where: { key: carrier.key },
    update: { name: carrier.name, ...(carrier.isActive === false ? { isActive: false } : {}) },
    create: carrier,
  });
}
console.log(`Seeded ${carriers.length} Carrier rows.`);

await prisma.$disconnect();
