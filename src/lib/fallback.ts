// Real catalogue from the owner's SEHDAN Organic rate list (2026-12-31).
// Each product is ONE listing with size variants (250g / 500g / 1kg), each
// variant with its own price. Shown until the database is connected and
// seeded; the seed writes the same catalogue into the database.
// Product photos are stock placeholders — the owner replaces them with real
// product photos in Admin > Products.
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export type Category = { id: string; slug: string; name: string; image: string; sortOrder: number };
export type ProductVariant = {
  id: string; label: string; price: number; salePrice: number | null; stock: number; sortOrder: number;
};
export type Product = {
  id: string; slug: string; name: string; description: string; price: number; salePrice: number | null;
  stock: number; image: string; gallery: string[]; featured: boolean; active: boolean;
  categoryId: string; category: Category; rating: number; reviewCount: number;
  variants: ProductVariant[];
};
export type Slide = { id: string; title: string; subtitle: string; image: string; buttonText: string; link: string };
export type Banner = Slide & { endsAt: string | null };
export type Settings = Record<string, string>;

export const FALLBACK_CATEGORIES: Category[] = [
  ["honey", "Honey", "1587049352846-4a222e784d38"],
  ["dry-fruits", "Dry Fruits", "1508747703725-719777637510"],
  ["shilajit", "Shilajit", "1587049352846-4a222e784d38"],
  ["oils", "Oils", "1474979266404-7eaacbcd87c5"],
  ["jackets", "Jackets", "1551028719-00167b16eac5"],
  ["clothes", "Clothes", "1521572163474-6864f9cf17ab"],
  ["perfume", "Perfume", "1541643600914-78b084683601"],
  ["watches", "Watches", "1524805444758-089113d48a6d"],
].map(([slug, name, photo], i) => ({ id: slug, slug, name, image: img(photo), sortOrder: i }));

// Variants as [label, price] pairs, smallest size first. Stock starts at 20
// per variant; the owner adjusts real stock in Admin > Products.
const P = (
  slug: string, name: string, cat: string, photo: string, description: string,
  variants: [string, number][], featured = false,
): Product => {
  const category = FALLBACK_CATEGORIES.find((c) => c.slug === cat)!;
  const vs: ProductVariant[] = variants.map(([label, price], i) => ({
    id: `${slug}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    label, price, salePrice: null, stock: 20, sortOrder: i,
  }));
  return {
    id: slug, slug, name, description,
    price: Math.min(...vs.map((v) => v.price)), salePrice: null,
    stock: vs.reduce((s, v) => s + v.stock, 0),
    image: img(photo), gallery: [img(photo)], featured, active: true,
    categoryId: category.id, category, rating: 0, reviewCount: 0, variants: vs,
  };
};

export const FALLBACK_PRODUCTS: Product[] = [
  // Honey
  P("beri-sidr-honey", "Beri / Sidr Honey", "honey", "1587049352846-4a222e784d38",
    "Pure Beri (Sidr) honey, packed fresh in a sealed jar. Choose 250g, 500g or 1kg. A natural sweetener for tea, warm milk and breakfast.",
    [["250g", 750], ["500g", 1500], ["1kg", 3000]], true),
  P("kikar-acacia-honey", "Kikar / Acacia Honey", "honey", "1512069772995-ec65ed45afd6",
    "Light and mild Kikar (Acacia) honey in a sealed jar. Choose 250g, 500g or 1kg. Easy to pour and gentle in taste.",
    [["250g", 750], ["500g", 1500], ["1kg", 3000]]),
  P("herbal-honey-honeydew-honey", "Herbal Honey / Honeydew Honey", "honey", "1471943311424-646960669fbc",
    "Herbal honey, also known as honeydew honey, with a rich, deep taste. Choose 250g, 500g or 1kg, packed in a sealed jar.",
    [["250g", 750], ["500g", 1500], ["1kg", 3000]]),
  P("sehdan-nut-infused-honey", "SEHDAN Nut-Infused Honey", "honey", "1596591606975-97ee5cef3a1e",
    "SEHDAN honey infused with premium nuts in one jar — honey and dry fruits together. Choose 500g or 1kg.",
    [["500g", 2400], ["1kg", 4500]], true),
  // Dry Fruits
  P("organic-almonds", "Organic Almonds", "dry-fruits", "1508747703725-719777637510",
    "Organic almonds, carefully cleaned and packed fresh. Choose 250g, 500g or 1kg. A wholesome daily snack for the whole family.",
    [["250g", 880], ["500g", 1750], ["1kg", 3400]], true),
  P("organic-walnuts", "Organic Walnuts", "dry-fruits", "1610725664285-7c57e6eeac3f",
    "Organic walnuts, shelled and packed fresh. Choose 250g, 500g or 1kg. Great for snacking, baking and desserts.",
    [["250g", 699], ["500g", 1299], ["1kg", 2599]]),
  P("organic-cashew-nuts-kaju", "Organic Cashew Nuts (Kaju)", "dry-fruits", "1606923829579-0cb981a83e2e",
    "Organic cashew nuts (kaju), creamy and fresh. Choose 250g, 500g or 1kg. Perfect for snacking and cooking.",
    [["250g", 1020], ["500g", 1999], ["1kg", 3999]]),
  P("sehdan-pistachio-nuts", "SEHDAN Pistachio Nuts", "dry-fruits", "1508061253366-f7da158b6d46",
    "SEHDAN pistachio nuts, roasted and packed fresh. Choose 250g, 500g or 1kg. A premium snack for guests and family.",
    [["250g", 930], ["500g", 1699], ["1kg", 3399]], true),
  P("natural-sun-dried-apricots", "Natural Sun-Dried Apricots", "dry-fruits", "1595475207225-428b62bda831",
    "Natural sun-dried apricots with a sweet, tangy taste. Choose 250g, 500g or 1kg. Enjoy as a snack or in desserts.",
    [["250g", 500], ["500g", 1150], ["1kg", 2300]]),
  P("natural-sun-dried-mulberries", "Natural Sun-Dried Mulberries", "dry-fruits", "1615485290382-441e4d049cb5",
    "Natural sun-dried mulberries, naturally sweet and chewy. Choose 250g, 500g or 1kg. A light, healthy snack.",
    [["250g", 500], ["500g", 899], ["1kg", 1899]]),
  P("sun-dried-raisins-kishmish", "Sun-Dried Raisins (Kishmish)", "dry-fruits", "1571115177098-24ec42ed204d",
    "Sun-dried raisins (kishmish), sweet and fresh. Choose 250g, 500g or 1kg. For snacking, baking and cooking.",
    [["250g", 650], ["500g", 1099], ["1kg", 2199]]),
  P("sehdan-premium-dry-fruit-winter-gift-hamper", "SEHDAN Premium Dry Fruit Winter Gift Hamper", "dry-fruits", "1549465220-1a8b9238cd48",
    "A curated gift box of premium dry fruits, ready for winter gifting. One gift hamper per order, packed with care.",
    [["Curated Gift Box", 3799]], true),
  // Cold-Pressed Oils
  P("cold-pressed-almond-oil", "Cold-Pressed Almond Oil", "oils", "1474979266404-7eaacbcd87c5",
    "Cold-pressed almond oil in a 100ml bottle. A light, nourishing oil for skin and hair care.",
    [["100ml", 800]]),
  P("cold-pressed-walnut-oil", "Cold-Pressed Walnut Oil", "oils", "1608248543803-ba4f8c70ae0b",
    "Cold-pressed walnut oil in a 100ml bottle, pressed in small batches for freshness.",
    [["100ml", 820]]),
  P("cold-pressed-apricot-oil", "Cold-Pressed Apricot Oil", "oils", "1615485500834-bc10199bc727",
    "Cold-pressed apricot oil in a 100ml bottle. Light and non-greasy, for skin and hair care.",
    [["100ml", 750]]),
];

export const FALLBACK_SLIDES: Slide[] = [
  { id: "s1", title: "Premium Shopping From The North", subtitle: "Pure honey, dry fruits, cold-pressed oils and more — delivered across Pakistan.", image: img("1506905925346-21bda4d32df4"), buttonText: "Shop Now", link: "/shop" },
  { id: "s2", title: "Pure Honey & Dry Fruits", subtitle: "Beri Sidr honey, almonds, walnuts and pistachios in 250g, 500g and 1kg packs.", image: img("1587049352846-4a222e784d38"), buttonText: "Shop Honey", link: "/shop?category=honey" },
  { id: "s3", title: "Dry Fruits, Packed Fresh", subtitle: "Almonds, cashews, apricots, mulberries and raisins at honest prices.", image: img("1508747703725-719777637510"), buttonText: "Shop Dry Fruits", link: "/shop?category=dry-fruits" },
];

export const FALLBACK_BANNERS: Banner[] = [
  { id: "b1", title: "New Year Sale", subtitle: "Use code NEWYEAR10 for 10% off orders over Rs. 2,000.", image: img("1472851294608-062f824d29cc"), buttonText: "Shop Sale", link: "/shop", endsAt: null },
];

export const DEFAULT_SETTINGS: Settings = {
  announcement: "Cash on Delivery available across Pakistan — Free delivery on orders over Rs. 5,000",
  deliveryCharge: "250",
  freeDeliveryThreshold: "5000",
  phone1: "+92 344 8679256",
  phone2: "+92 347 5484428",
  whatsapp: "923448679256",
  email: "",
  address: "Gilgit-Baltistan, Pakistan",
  metaTitle: "North Super Mart — Premium Shopping From The North",
  metaDescription: "Shop pure honey, premium dry fruits and cold-pressed oils online in Pakistan, in 250g, 500g and 1kg packs. Cash on Delivery, easy ordering, fast delivery.",
  returnsPolicy: "You can return unused products in original packaging within 7 days of delivery. Contact us on WhatsApp with your order number to start a return. Refunds are processed after we receive and inspect the item. Perishable and opened hygiene products cannot be returned unless they arrive damaged or incorrect.",
  privacyPolicy: "We collect only the information needed to process your order: name, phone number, address and order details. We never sell your data. Your phone number is used for order confirmation and delivery updates only.",
  termsPolicy: "By placing an order you agree to pay the order total on delivery (Cash on Delivery) unless another payment method is arranged with us on WhatsApp. Prices and availability may change; we confirm every order by phone or WhatsApp before dispatch.",
};

export const money = (n: number) => `Rs. ${n.toLocaleString("en-PK")}`;
export const variantPrice = (v: { price: number; salePrice: number | null }) => v.salePrice ?? v.price;
// Lowest price a customer can pay for this product (drives "From Rs. X",
// sorting and budget filters).
export const effectivePrice = (p: { price: number; salePrice: number | null; variants?: ProductVariant[] }) =>
  p.variants?.length ? Math.min(...p.variants.map(variantPrice)) : (p.salePrice ?? p.price);
export const hasSale = (p: { salePrice: number | null; variants?: ProductVariant[] }) =>
  Boolean(p.salePrice) || Boolean(p.variants?.some((v) => v.salePrice));
export const defaultVariant = (p: Product): ProductVariant =>
  p.variants.find((v) => v.stock > 0) ?? p.variants[0] ??
  { id: "", label: "", price: p.price, salePrice: p.salePrice, stock: p.stock, sortOrder: 0 };
