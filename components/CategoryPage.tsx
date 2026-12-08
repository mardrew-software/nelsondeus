import { useSiteData } from "../lib/data";
import ItemGrid from "./ItemGrid";
import Layout from "./Layout";

interface CategoryPageProps {
  category: string;
  title: string;
}

export default function CategoryPage({ category, title }: CategoryPageProps) {
  const { data, loading, error } = useSiteData();

  const items = data.items.filter(
    (item) => (item.category ?? "").toLowerCase() === category.toLowerCase(),
  );

  return (
    <Layout title={title}>
      {loading && (
        <div className="px-6 py-20 text-center text-ink/60">Loading…</div>
      )}
      {error && (
        <div className="px-6 py-20 text-center text-red-700">
          Failed to load content.
        </div>
      )}
      {!loading && !error && <ItemGrid items={items} />}
    </Layout>
  );
}
