import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/data";
import { variantPrice } from "@/lib/fallback";
import { ProductCard } from "@/components/store";
import { ProductDetail } from "@/components/shop-client";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description.slice(0, 160), images: [product.image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { product, reviews, related } = await getProduct(slug);
  if (!product) notFound();
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://northsupermart.pk";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name,
    description: product.description, image: product.image, category: product.category.name,
    offers: product.variants.length > 1 ? {
      "@type": "AggregateOffer", url: `${site}/product/${product.slug}`, priceCurrency: "PKR",
      lowPrice: Math.min(...product.variants.map(variantPrice)),
      highPrice: Math.max(...product.variants.map(variantPrice)),
      offerCount: product.variants.length,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    } : {
      "@type": "Offer", url: `${site}/product/${product.slug}`, priceCurrency: "PKR",
      price: product.variants.length ? variantPrice(product.variants[0]) : product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating.toFixed(1), reviewCount: product.reviewCount } } : {}),
  };
  return (
    <div className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} reviews={reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />
      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><div><span className="eyebrow">You May Also Like</span><h2>Related Products</h2></div></div>
          <div className="grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
