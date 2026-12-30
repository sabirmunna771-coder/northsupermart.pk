import type { MetadataRoute } from "next";
import { getStorefront } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://northsupermart.pk";
  const store = await getStorefront();
  const pages = ["", "/shop", "/faq", "/contact", "/returns", "/privacy", "/terms", "/track"].map((p) => ({
    url: `${site}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7,
  }));
  const cats = store.categories.map((c) => ({
    url: `${site}/shop?category=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8,
  }));
  const products = store.products.map((p) => ({
    url: `${site}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.9,
  }));
  return [...pages, ...cats, ...products];
}
