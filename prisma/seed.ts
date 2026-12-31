import { PrismaClient } from "@prisma/client";
import {
  FALLBACK_BANNERS, FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_SLIDES, DEFAULT_SETTINGS,
} from "../src/lib/fallback";

const prisma = new PrismaClient();

// Dummy starter products from the first launch. The owner asked for all of
// them to be deleted; re-running this seed removes them from the live
// database (their reviews and variants cascade; past orders keep their
// item name/price snapshots).
const DUMMY_PRODUCT_SLUGS = [
  "gilgit-almonds-500g", "mixed-dry-fruits-1kg", "pure-aftabi-shilajit-20g",
  "shilajit-resin-10g", "apricot-kernel-oil-100ml", "walnut-oil-100ml",
  "mens-leather-jacket", "winter-puffer-jacket", "premium-cotton-kurta",
  "classic-shalwar-kameez", "oud-perfume-50ml", "attar-collection-12ml",
  "classic-steel-watch", "leather-strap-watch",
];

async function main() {
  const removed = await prisma.product.deleteMany({
    where: { slug: { in: DUMMY_PRODUCT_SLUGS } },
  });
  if (removed.count) console.log(`Deleted ${removed.count} dummy starter product(s).`);

  for (const c of FALLBACK_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, image: c.image, sortOrder: c.sortOrder },
      create: { slug: c.slug, name: c.name, image: c.image, sortOrder: c.sortOrder },
    });
  }

  // Real catalogue: one product listing per item, size variants with their
  // own prices (250g / 500g / 1kg). Create-if-missing only, so re-running
  // the seed never overwrites owner edits to prices, stock or photos.
  let created = 0;
  for (const p of FALLBACK_PRODUCTS) {
    const category = await prisma.category.findUnique({ where: { slug: p.category.slug } });
    if (!category) continue;
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;
    await prisma.product.create({
      data: {
        slug: p.slug, name: p.name, description: p.description,
        price: p.price, salePrice: p.salePrice, stock: p.stock,
        image: p.image, gallery: p.gallery, featured: p.featured,
        active: true, categoryId: category.id,
        variants: {
          create: p.variants.map((v) => ({
            label: v.label, price: v.price, salePrice: v.salePrice,
            stock: v.stock, sortOrder: v.sortOrder,
          })),
        },
      },
    });
    created++;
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
  console.log(`Seed complete: ${FALLBACK_CATEGORIES.length} categories, ${FALLBACK_PRODUCTS.length} real products with size variants (${created} newly created), slides, banner, NEWYEAR10 coupon, settings.`);
  console.log("NOTE: product photos are stock placeholders. Replace them in Admin > Products. Variant stock starts at 20 per size — set real stock in Admin > Products.");
}

main().finally(() => prisma.$disconnect());
