"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { products } from "@/lib/data";

function matchesQuery(product: (typeof products)[number], query: string) {
  const haystack = [product.name, product.description, product.category, product.brand, ...product.keywords]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return products.filter((product) => matchesQuery(product, trimmed)).slice(0, 6);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goToResults = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    router.push(`/produtos?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div ref={containerRef} className={`relative ${className ?? ""}`}>
      <div className="flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 focus-within:border-brand">
        <Search className="mr-2 h-4 w-4 flex-shrink-0 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") goToResults();
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Buscar produtos..."
          className="w-full min-w-0 bg-transparent placeholder:text-zinc-400 focus:outline-none"
        />
      </div>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-zinc-500">Nenhum produto encontrado para &quot;{query}&quot;.</p>
          ) : (
            <>
              <ul>
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/produtos/${product.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-zinc-50"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-10 w-10 flex-shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-zinc-900">{product.name}</p>
                        <p className="text-xs text-zinc-500">
                          R$ {product.promotionalPrice ?? product.price}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={goToResults}
                className="w-full border-t border-zinc-100 px-4 py-2 text-left text-xs font-semibold text-amber-700 hover:bg-zinc-50"
              >
                Ver todos os resultados para &quot;{query}&quot;
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
