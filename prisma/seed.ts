import { PrismaClient } from "@prisma/client";
import {
  FALLBACK_BANNERS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_SLIDES, DEFAULT_SETTINGS,
} from "../src/lib/fallback";

const prisma = new PrismaClient();

async function main() {
  for (const c of FALLBACK_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, image: c.image, sortOrder: c.sortOrder },
      create: { slug: c.slug, name: c.name, image: c.image, sortOrder: c.sortOrder },
    });
  }
  for (const p of FALLBACK_PRODUCTS) {
    const category = await prisma.category.findUnique({ where: { slug: p.category.slug } });
    if (!category) continue;
    const data = {
      name: p.name, description: p.description, price: p.price, salePrice: p.salePrice,
      stock: p.stock, image: p.image, gallery: p.gallery, featured: p.featured,
      active: true, categoryId: category.id,
    };
    // Only create starter products once so owner edits are never overwritten.
    await prisma.product.upsert({ where: { slug: p.slug }, update: {}, create: { slug: p.slug, ...data } });
  }
  if ((await prisma.slide.count()) === 0) {
    for (const [i, s] of FALLBACK_SLIDES.entries())
      await prisma.slide.create({ data: { title: s.title, subtitle: s.subtitle, image: s.image, buttonText: s.buttonText, link: s.link, sortOrder: i } });
  }
  if ((await prisma.banner.count()) === 0) {
    for (const [i, b] of FALLBACK_BANNERS.entries())
      await prisma.banner.create({ data: { title: b.title, subtitle: b.subtitle, image: b.image, buttonText: b.buttonText, link: b.link, sortOrder: i } });
  }
  await prisma.coupon.upsert({
    where: { code: "NEWYEAR10" }, update: {},
    create: { code: "NEWYEAR10", type: "percent", value: 10, minOrder: 2000, active: true },
  });
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log("Seed complete: 7 categories, 14 starter products, slides, banner, NEWYEAR10 coupon, settings.");
  console.log("IMPORTANT: starter prices/photos are placeholders. Replace them in Admin > Products.");
}

main().finally(() => prisma.$disconnect());
