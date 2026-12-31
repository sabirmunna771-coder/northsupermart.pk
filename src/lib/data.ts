import { prisma, hasDb } from "./db";
import {
  FALLBACK_BANNERS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_SLIDES,
  DEFAULT_SETTINGS, type Banner, type Category, type Product, type Settings, type Slide,
} from "./fallback";

export type Storefront = {
  categories: Category[]; products: Product[]; slides: Slide[]; banners: Banner[];
  settings: Settings; dbConnected: boolean;
};

const mapProduct = (p: any): Product => {
  const approved = (p.reviews ?? []).filter((r: any) => r.status === "Approved");
  const variants = [...(p.variants ?? [])].sort((a: any, b: any) => a.sortOrder - b.sortOrder);
  return {
    ...p,
    variants,
    // Variant stock is the source of truth; product stock mirrors its sum.
    stock: variants.length ? variants.reduce((sum: number, v: any) => sum + v.stock, 0) : p.stock,
    rating: approved.length ? approved.reduce((s: number, r: any) => s + r.rating, 0) / approved.length : 0,
    reviewCount: approved.length,
  };
};

export async function getStorefront(): Promise<Storefront> {
  if (hasDb()) {
    try {
      const [categories, products, slides, banners, settings] = await Promise.all([
        prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.product.findMany({
          where: { active: true },
          include: { category: true, reviews: true, variants: { orderBy: { sortOrder: "asc" } } },
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        }),
        prisma.slide.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
        prisma.banner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
        prisma.setting.findMany(),
      ]);
      if (categories.length) {
        return {
          categories,
          products: products.map(mapProduct),
          slides: slides.length ? slides : FALLBACK_SLIDES,
          banners: banners.map((b) => ({ ...b, endsAt: b.endsAt?.toISOString() ?? null })),
          settings: { ...DEFAULT_SETTINGS, ...Object.fromEntries(settings.map((s) => [s.key, s.value])) },
          dbConnected: true,
        };
      }
    } catch (e) {
      console.error("Database unreachable, showing built-in catalogue.", e);
    }
  }
  return {
    categories: FALLBACK_CATEGORIES, products: FALLBACK_PRODUCTS, slides: FALLBACK_SLIDES,
    banners: FALLBACK_BANNERS, settings: DEFAULT_SETTINGS, dbConnected: false,
  };
}

export async function getProduct(slug: string) {
  const store = await getStorefront();
  const product = store.products.find((p) => p.slug === slug) ?? null;
  let reviews: { id: string; name: string; rating: number; comment: string; createdAt: Date }[] = [];
  if (product && store.dbConnected) {
    reviews = await prisma.review.findMany({
      where: { productId: product.id, status: "Approved" }, orderBy: { createdAt: "desc" },
    }).catch(() => []);
  }
  const related = product
    ? store.products.filter((p) => p.category.slug === product.category.slug && p.id !== product.id).slice(0, 4)
    : [];
  return { store, product, reviews, related };
}
