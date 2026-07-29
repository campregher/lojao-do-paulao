import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { posts } from "@/lib/blog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Blog | Loja do Paulão",
  description: "Artigos SEO sobre organização de estoque, transporte e melhores práticas para caixas hortifruti.",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Blog</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Conteúdo SEO e autoridade</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <Card key={post.slug}>
            <CardHeader>
              <CardTitle>{post.title}</CardTitle>
              <p className="mt-2 text-sm text-zinc-600">{post.excerpt}</p>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href={`/blog/${post.slug}`}>
                  Ler artigo <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
