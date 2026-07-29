import type { NextConfig } from "next";

// Fixa a raiz do workspace no diretório do projeto. Sem isso, o Next.js pode inferir
// um diretório pai como raiz (por causa de outro lockfile acima na árvore), o que já
// causou um crash do Turbopack ao gerar identificadores de asset a partir de um caminho
// com caractere acentuado. Usar __dirname mantém isso portável entre máquinas/CI.
const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
