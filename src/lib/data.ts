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
  widthCm: 36.6,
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

export const products: Product[] = [
  {
    id: 1,
    name: "Caixa Plástica 52 Litros",
    slug: "caixa-plastica-52-litros",
    sku: "CX-52-001",
    description:
      "Caixa plástica hortifruti com alta resistência, ideal para frutas, verduras, legumes e uso em atacado.",
    price: 89.9,
    promotionalPrice: 74.9,
    images: [
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
    ],
    video: "https://www.youtube.com/embed/ScMzIvxBSi4",
    unitsPerPackage: 1,
    stock: 240,
    category: "Hortifruti",
    brand: "Loja do Paulão",
    seoTitle: "Caixa Plástica 52 Litros - Loja do Paulão",
    seoDescription: "Caixa plástica hortifruti de alta resistência para supermercados, mercados e atacado.",
    keywords: ["caixa plastica", "hortifruti", "atacado", "52 litros"],
    featured: true,
  },
  {
    id: 2,
    name: "Kit 2 Caixas",
    slug: "kit-2-caixas",
    sku: "KIT-002",
    description: "Kit econômico com duas caixas plásticas resistentes para pequenos negócios e consumidores.",
    price: 149.9,
    promotionalPrice: 129.9,
    images: ["https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80"],
    unitsPerPackage: 2,
    stock: 110,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 2 Caixas Plásticas Hortifruti",
    seoDescription: "Kit econômico para organização e transporte de produtos frescos.",
    keywords: ["kit caixas", "caixas hortifruti", "ecommerce"],
  },
  {
    id: 3,
    name: "Kit 5 Caixas",
    slug: "kit-5-caixas",
    sku: "KIT-005",
    description: "Ideal para mercados, padarias e hortifrutis que precisam de organização contínua.",
    price: 349.9,
    promotionalPrice: 299.9,
    images: ["https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?auto=format&fit=crop&w=900&q=80"],
    unitsPerPackage: 5,
    stock: 85,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 5 Caixas Plásticas Hortifruti",
    seoDescription: "Kit de 5 caixas para operação logística simples e com alta resistência.",
    keywords: ["kit 5 caixas", "hortifruti", "mercado"],
  },
  {
    id: 4,
    name: "Kit 10 Caixas",
    slug: "kit-10-caixas",
    sku: "KIT-010",
    description: "Solução completa para restaurantes, açougues e distribuidores com fluxo constante.",
    price: 699.9,
    promotionalPrice: 599.9,
    images: ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80"],
    unitsPerPackage: 10,
    stock: 64,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 10 Caixas Plásticas Hortifruti",
    seoDescription: "Kit de 10 caixas para operação de alta demanda e logística eficiente.",
    keywords: ["kit 10 caixas", "restaurante", "distribuidora"],
  },
  {
    id: 5,
    name: "Kit 20 Caixas",
    slug: "kit-20-caixas",
    sku: "KIT-020",
    description: "Estrutura ideal para empresas que buscam escala, custo-benefício e praticidade.",
    price: 1299.9,
    promotionalPrice: 1099.9,
    images: ["https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80"],
    unitsPerPackage: 20,
    stock: 40,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 20 Caixas Plásticas Hortifruti",
    seoDescription: "Kit com 20 caixas para negócios de médio e grande porte.",
    keywords: ["kit 20 caixas", "atacado", "empresa"],
  },
  {
    id: 6,
    name: "Kit 50 Caixas",
    slug: "kit-50-caixas",
    sku: "KIT-050",
    description: "Estratégia para atacado e CEASA com excelente aproveitamento de espaço e resistência.",
    price: 2999.9,
    promotionalPrice: 2499.9,
    images: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80"],
    unitsPerPackage: 50,
    stock: 18,
    category: "Kit",
    brand: "Loja do Paulão",
    seoTitle: "Kit 50 Caixas Plásticas Hortifruti",
    seoDescription: "Kit de 50 caixas para atacado e grande escala em logística agrícola.",
    keywords: ["kit 50 caixas", "ceasa", "atacado"],
  },
];

export const featuredProducts = products.filter((product) => product.featured);
