import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { fetchProducts } from "../lib/hygraph";
import type { Product } from "../lib/types";
import EmbedPlayerTile from "@/components/EmbedPlayerTile";

const CURRENCY = "EUR";

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: CURRENCY,
  }).format(value);
}

function ProductCard({
  product,
  buying,
  onBuy,
}: {
  product: Product;
  buying: boolean;
  onBuy: () => void;
}) {
  const images = product.images?.images ?? [];
  const cols =
    product.images?.cols && product.images.cols > 0
      ? product.images.cols
      : images.length || 1;

  return (
    <article className="grid grid-cols-[65%_1fr] gap-8 items-start">
      <div
        className="grid gap-1 md:gap-4"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        <EmbedPlayerTile src={product.embedPlayer ?? ""} title={product.name} />
        {images.map((img, i) => (
          <img
            key={i}
            src={img.url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ))}
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-ink">{product.name}</h2>
        <div className="text-red-500 font-bold text-lg text-ink">{formatPrice(product.price)}</div>
        {product.description?.html && (
          <div
            className="text-xs text-ink/80"
            dangerouslySetInnerHTML={{ __html: product.description.html }}
          />
        )}
        <button
          type="button"
          onClick={onBuy}
          disabled={buying}
          className="cursor-pointer mt-4 bg-red-500 px-3 py-2 font-medium uppercase tracking-wide text-pink-site transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {buying ? "Loading" : "Buy now"}
        </button>
      </div>
    </article>
  );
}

export default function Store() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [buyingSlug, setBuyingSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProducts()
      .then((res) => {
        if (!cancelled) setProducts(res);
      })
      .catch(() => {
        if (!cancelled) setError("Failed to load products.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function buy(slug: string) {
    setBuyingSlug(slug);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!response.ok) throw new Error("checkout failed");
      const { checkoutUrl } = (await response.json()) as { checkoutUrl?: string };
      if (!checkoutUrl) throw new Error("no checkout url");
      window.location.href = checkoutUrl;
    } catch {
      setError("Could not start checkout. Please try again.");
      setBuyingSlug(null);
    }
  }

  return (
    <Layout title="store">
      <div className="px-6 py-16 md:py-24">
        {loading && <div className="text-center text-ink/60">Loading…</div>}

        {!loading && products.length === 0 && (
          <div className="text-center text-ink/60">Nothing for sale yet.</div>
        )}

        <div className="flex flex-col gap-16">
          {products.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()).map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              buying={buyingSlug === product.slug}
              onBuy={() => buy(product.slug)}
            />
          ))}
        </div>

        {error && (
          <div className="mt-8 text-center text-red-700">{error}</div>
        )}
      </div>
    </Layout>
  );
}
