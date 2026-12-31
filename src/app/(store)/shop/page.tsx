import type { Metadata } from "next";
import Link from "next/link";
import { getStorefront } from "@/lib/data";
import { effectivePrice, hasSale } from "@/lib/fallback";
import { ProductCard } from "@/components/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Browse pure honey, dry fruits and cold-pressed oils at North Super Mart, in 250g, 500g and 1kg packs. Cash on Delivery across Pakistan.",
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const store = await getStorefront();
  let products = store.products;
  if (sp.category) products = products.filter((p) => p.category.slug === sp.category);
  if (sp.q) { const q = sp.q.toLowerCase(); products = products.filter((p) => `${p.name} ${p.category.name} ${p.description}`.toLowerCase().includes(q)); }
  if (sp.min) products = products.filter((p) => effectivePrice(p) >= Number(sp.min));
  if (sp.max) products = products.filter((p) => effectivePrice(p) <= Number(sp.max));
  if (sp.sale) products = products.filter((p) => hasSale(p));
  if (sp.sort === "price-asc") products = [...products].sort((a, b) => effectivePrice(a) - effectivePrice(b));
  if (sp.sort === "price-desc") products = [...products].sort((a, b) => effectivePrice(b) - effectivePrice(a));
  if (sp.sort === "name") products = [...products].sort((a, b) => a.name.localeCompare(b.name));
  const activeCat = store.categories.find((c) => c.slug === sp.category);
  const keep = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "sort") as any).toString();
  return (
    <div className="wrap page">
      <span className="eyebrow">North Super Mart</span>
      <h1>{activeCat ? activeCat.name : sp.q ? `Results for “${sp.q}”` : "Shop All Products"}</h1>
      <p className="muted">{products.length} product{products.length === 1 ? "" : "s"} — Cash on Delivery available across Pakistan.</p>
      <div className="filters">
        <Link href="/shop" className={!sp.category ? "on" : ""}>All</Link>
        {store.categories.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`} className={sp.category === c.slug ? "on" : ""}>{c.name}</Link>)}
        <form method="get" style={{ marginLeft: "auto" }}>
          {keep && [...new URLSearchParams(keep)].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <select name="sort" defaultValue={sp.sort || ""} aria-label="Sort products">
            <option value="">Sort: Featured</option><option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option><option value="name">Name A–Z</option>
          </select>{" "}<button className="btn ghost" type="submit">Apply</button>
        </form>
      </div>
      {products.length === 0
        ? <div className="panel"><h3>No products found</h3><p className="muted">Try another category or search term, or ask us on WhatsApp at +92 344 8679256.</p></div>
        : <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}
