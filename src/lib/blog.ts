export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
};

export const posts: BlogPost[] = [
  {
    slug: "como-organizar-estoque",
    title: "Como organizar estoque com caixas hortifruti",
    excerpt: "Boas práticas de empilhamento, rotatividade e higienização para reduzir perdas no hortifruti.",
    content: [
      "A organização do estoque é um dos fatores que mais impacta a perda de produtos perecíveis em mercados, hortifrutis e distribuidoras.",
      "Caixas plásticas vazadas, como as da Loja do Paulão, favorecem a circulação de ar e ajudam a manter frutas e verduras frescas por mais tempo, além de facilitar a limpeza entre um lote e outro.",
      "Recomenda-se seguir o método PEPS (Primeiro que Entra, Primeiro que Sai), etiquetar as caixas por data de recebimento e evitar empilhamentos acima da capacidade indicada para não comprometer a resistência das caixas inferiores.",
    ],
  },
  {
    slug: "como-transportar-frutas",
    title: "Como transportar frutas com segurança",
    excerpt: "Cuidados essenciais no transporte de frutas e verduras para evitar amassados e perdas no trajeto.",
    content: [
      "O transporte inadequado é uma das principais causas de perdas entre a colheita e o ponto de venda.",
      "Caixas plásticas de alta resistência absorvem melhor os impactos do trajeto do que embalagens de papelão, além de serem reutilizáveis e mais sustentáveis.",
      "Evite excesso de carga por caixa, distribua o peso de forma uniforme no veículo e prefira empilhamento intertravado para reduzir a movimentação da carga durante o transporte.",
    ],
  },
  {
    slug: "caixas-agricolas",
    title: "Caixas agrícolas e sua eficiência logística",
    excerpt: "Por que caixas plásticas agrícolas são hoje o padrão logístico do CEASA e das distribuidoras.",
    content: [
      "Caixas agrícolas plásticas substituíram gradualmente o uso de caixas de madeira e papelão em centrais de abastecimento por oferecerem maior durabilidade e padronização.",
      "A padronização de dimensões facilita o empilhamento em paletes, otimiza o espaço em caminhões e reduz o tempo de carga e descarga em operações de grande volume, como CEASA e distribuidoras.",
      "Além disso, por serem laváveis e reutilizáveis, reduzem o custo por ciclo logístico quando comparadas a embalagens descartáveis.",
    ],
  },
];

export function getPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}
