import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPostBySlug, posts } from "@/lib/blog";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Artigo não encontrado | Loja do Paulão" };
  }

  return {
    title: `${post.title} | Loja do Paulão`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/blog" className="mb-8 flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800">
        <ArrowLeft className="h-4 w-4" /> Voltar para o blog
      </Link>

      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Blog Loja do Paulão</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{post.title}</h1>

      <div className="prose prose-zinc mt-8 max-w-none space-y-4 text-base leading-relaxed text-zinc-700">
        {post.content.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
