import { prisma, hasDb } from "./db";
import { DEFAULT_SETTINGS, type Settings } from "./fallback";

export async function getAdminData() {
  const empty = {
    dbConnected: false, products: [] as any[], categories: [] as any[], orders: [] as any[],
    coupons: [] as any[], reviews: [] as any[], slides: [] as any[], banners: [] as any[],
    settings: DEFAULT_SETTINGS as Settings,
  };
  if (!hasDb()) return empty;
  try {
    const [products, categories, orders, coupons, reviews, slides, banners, settings] = await Promise.all([
      prisma.product.findMany({ include: { category: true, variants: { orderBy: { sortOrder: "asc" } } }, orderBy: { createdAt: "desc" } }),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
      prisma.coupon.findMany({ orderBy: { code: "asc" } }),
      prisma.review.findMany({ include: { product: true }, orderBy: { createdAt: "desc" } }),
      prisma.slide.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.setting.findMany(),
    ]);
    return {
      dbConnected: true, products, categories, orders, coupons, reviews, slides, banners,
      settings: { ...DEFAULT_SETTINGS, ...Object.fromEntries(settings.map((s) => [s.key, s.value])) },
    };
  } catch (e) {
    console.error("Admin data load failed", e);
    return empty;
  }
}
