import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// O Prisma CLI só carrega ".env" por padrão. O resto do projeto (Next.js) usa ".env.local",
// então replicamos essa convenção aqui pra usar um único arquivo em dev local.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}

// A CLI (migrate, studio, db push) precisa de uma conexão direta com o Postgres.
// Em produção na Vercel, DATABASE_URL aponta para o pooler (pgbouncer) do Supabase,
// que não suporta as operações que o Prisma Migrate usa — por isso DIRECT_URL
// (porta 5432, sem pooler) é usada aqui. Em dev local, se DIRECT_URL não existir,
// cai de volta para DATABASE_URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
