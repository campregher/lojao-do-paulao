export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  promotionalPrice?: number;
  images: string[];
  video?: string;
  unitsPerPackage: number; // quantas caixas físicas de 52L esse SKU representa
  stock: number;
  category: string;
  brand: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  featured?: boolean;
};

// Especificação física da caixa de 52L. Todo produto do catálogo é um múltiplo
// dessa mesma caixa (a unitária ou os kits), então o peso/cubagem de qualquer
// item é sempre BOX_SPEC × unitsPerPackage — nunca um valor solto por produto.
export const BOX_SPEC = {
  weightKg: 2,
  heightCm: 31,
  widthCm: 36.7,
  lengthCm: 55,
  volumeLiters: 52,
};

export function getProductWeightKg(product: Pick<Product, "unitsPerPackage">) {
  return Number((BOX_SPEC.weightKg * product.unitsPerPackage).toFixed(2));
}

export function getProductVolumeLiters(product: Pick<Product, "unitsPerPackage">) {
  return BOX_SPEC.volumeLiters * product.unitsPerPackage;
}

// Aceita links "crus" (watch?v=, youtu.be, vimeo.com/ID) além de links já em formato embed,
// já que o campo `video` do produto é preenchido manualmente com o que a pessoa colar do YouTube/Vimeo.
export function getEmbeddableVideoUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        const videoId = parsed.searchParams.get("v");
        return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
      }
      if (parsed.pathname.startsWith("/embed/")) return url;
      if (parsed.pathname.startsWith("/shorts/")) {
        return `https://www.youtube.com/embed/${parsed.pathname.split("/")[2]}`;
      }
      return null;
    }

    if (host === "youtu.be") {
      const videoId = parsed.pathname.slice(1);
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }

    if (host === "vimeo.com") {
      const videoId = parsed.pathname.split("/").filter(Boolean)[0];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }

    if (host === "player.vimeo.com") return url;

    return null;
  } catch {
    return null;
  }
}

const BASE_DESCRIPTION =
  "Caixa plástica organizadora de 52 litros, vazada, com alças laterais reforçadas e estrutura empilhável (até 10 caixas). Fabricada em Polietileno de Alta Densidade (PEAD), resistente a impacto e umidade, fácil de higienizar. Ideal para mercados, hortifrutis, padarias, açougues, indústrias, centros de distribuição e estoques em geral. Garantia de 90 dias contra defeitos de fabricação.";

export const products: Product[] = [
  {
    id: 1,
    name: "Caixa Plástica 52 Litros para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola — Vazada, Empilhável e Resistente",
    slug: "caixa-plastica-52-litros",
    sku: "52L",
    description:
      "Caixa plástica hortifruti de alta resistência, vazada, empilhável e com alças reforçadas — ideal para mercados, hortifrutis e uso comercial em geral.",
    price: 64.9,
    images: [
      "/produtos/caixa-52l-1.png",
      "/produtos/caixa-52l-2.png",
      "/produtos/caixa-52l-3.png",
      "/produtos/caixa-52l-4.png",
    ],
    unitsPerPackage: 1,
    stock: 100,
    category: "Hortifruti",
    brand: "Loja do Paulão",
    seoTitle: "Caixa Plástica 52 Litros para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola",
    seoDescription: "Caixa plástica hortifruti de alta resistência para mercados, distribuidoras e atacado.",
    keywords: [
      "caixa plastica 52 litros",
      "caixa hortifruti",
      "caixa empilhavel",
      "atacado",
      "mercado",
      "ceasa",
      "caixa agricola",
      "caixa para feirante",
    ],
    featured: true,
  },
  {
    id: 2,
    name: "Kit 2 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola — Alta Resistência e Empilhável",
    slug: "kit-2-caixas",
    sku: "SL52-KIT2",
    description: `Kit com 2 unidades. ${BASE_DESCRIPTION}`,
    price: 89.7,
    images: [
      "/produtos/kit-2-caixas.png",
      "/produtos/caixa-52l-2.png",
      "/produtos/caixa-52l-3.png",
      "/produtos/caixa-52l-4.png",
    ],
    unitsPerPackage: 2,
    stock: 50,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 2 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola",
    seoDescription: "Kit com 2 caixas plásticas de 52 litros para organização e transporte comercial.",
    keywords: ["kit 2 caixas", "caixa plastica 52 litros", "hortifruti", "atacado", "ceasa", "caixa agricola", "feirante"],
  },
  {
    id: 3,
    name: "Kit 3 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola — Alta Resistência e Empilhável",
    slug: "kit-3-caixas",
    sku: "SL52-KIT3",
    description: `Kit com 3 unidades. ${BASE_DESCRIPTION}`,
    price: 140.4,
    images: [
      "/produtos/kit-3-caixas.png",
      "/produtos/caixa-52l-2.png",
      "/produtos/caixa-52l-3.png",
      "/produtos/caixa-52l-4.png",
    ],
    unitsPerPackage: 3,
    stock: 40,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 3 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola",
    seoDescription: "Kit com 3 caixas plásticas de 52 litros para mercados, padarias e açougues.",
    keywords: ["kit 3 caixas", "caixa plastica 52 litros", "hortifruti", "atacado", "ceasa", "caixa agricola", "feirante"],
  },
  {
    id: 4,
    name: "Kit 4 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola — Alta Resistência e Empilhável",
    slug: "kit-4-caixas",
    sku: "SL52-KIT4",
    description: `Kit com 4 unidades. ${BASE_DESCRIPTION}`,
    price: 187.2,
    images: [
      "/produtos/kit-4-caixas.png",
      "/produtos/caixa-52l-2.png",
      "/produtos/caixa-52l-3.png",
      "/produtos/caixa-52l-4.png",
    ],
    unitsPerPackage: 4,
    stock: 30,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 4 Caixas Plásticas 52L para Mercado, CEASA, Distribuidora, Hortifruti, Feirante e Uso Agrícola",
    seoDescription: "Kit com 4 caixas plásticas de 52 litros para distribuidoras e restaurantes.",
    keywords: ["kit 4 caixas", "caixa plastica 52 litros", "hortifruti", "atacado", "ceasa", "caixa agricola", "feirante"],
  },
];

export const featuredProducts = products.filter((product) => product.featured);
