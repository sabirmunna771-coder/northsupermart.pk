// Starter catalogue shown until the database is connected and seeded.
// Prices/photos are placeholders — the owner replaces them in Admin > Products.
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export type Category = { id: string; slug: string; name: string; image: string; sortOrder: number };
export type Product = {
  id: string; slug: string; name: string; description: string; price: number; salePrice: number | null;
  stock: number; image: string; gallery: string[]; featured: boolean; active: boolean;
  categoryId: string; category: Category; rating: number; reviewCount: number;
};
export type Slide = { id: string; title: string; subtitle: string; image: string; buttonText: string; link: string };
export type Banner = Slide & { endsAt: string | null };
export type Settings = Record<string, string>;

export const FALLBACK_CATEGORIES: Category[] = [
  ["dry-fruits", "Dry Fruits", "1508747703725-719777637510"],
  ["shilajit", "Shilajit", "1587049352846-4a222e784d38"],
  ["oils", "Oils", "1474979266404-7eaacbcd87c5"],
  ["jackets", "Jackets", "1551028719-00167b16eac5"],
  ["clothes", "Clothes", "1521572163474-6864f9cf17ab"],
  ["perfume", "Perfume", "1541643600914-78b084683601"],
  ["watches", "Watches", "1524805444758-089113d48a6d"],
].map(([slug, name, photo], i) => ({ id: slug, slug, name, image: img(photo), sortOrder: i }));

const P = (
  slug: string, name: string, cat: string, price: number, salePrice: number | null,
  stock: number, photo: string, description: string, featured = false,
): Product => {
  const category = FALLBACK_CATEGORIES.find((c) => c.slug === cat)!;
  return {
    id: slug, slug, name, description, price, salePrice, stock, image: img(photo),
    gallery: [img(photo)], featured, active: true, categoryId: category.id, category, rating: 0, reviewCount: 0,
  };
};

export const FALLBACK_PRODUCTS: Product[] = [
  P("gilgit-almonds-500g", "Gilgit Almonds 500g", "dry-fruits", 2400, 1999, 40, "1508747703725-719777637510", "Premium almonds from the northern valleys, carefully cleaned and packed fresh. Rich in protein, healthy fats and vitamin E.", true),
  P("mixed-dry-fruits-1kg", "Mixed Dry Fruits 1kg", "dry-fruits", 4200, 3599, 30, "1596591606975-97ee5cef3a1e", "A premium mix of almonds, walnuts, cashews, raisins and dried apricots. Perfect for family snacking and gifting.", true),
  P("pure-aftabi-shilajit-20g", "Pure Aftabi Shilajit 20g", "shilajit", 4500, 3999, 25, "1587049352846-4a222e784d38", "Pure Aftabi shilajit resin sourced from the high mountains of Gilgit-Baltistan. Dissolve a pea-sized amount in warm water or milk.", true),
  P("shilajit-resin-10g", "Shilajit Resin 10g", "shilajit", 2600, null, 35, "1512069772995-ec65ed45afd6", "Natural shilajit resin in a handy 10g jar, a great way to start your daily wellness routine."),
  P("apricot-kernel-oil-100ml", "Apricot Kernel Oil 100ml", "oils", 1500, 1299, 50, "1474979266404-7eaacbcd87c5", "Cold-pressed apricot kernel oil from Hunza apricots. Nourishing for skin and hair, light and non-greasy."),
  P("walnut-oil-100ml", "Walnut Oil 100ml", "oils", 1800, null, 28, "1608248543803-ba4f8c70ae0b", "Pure walnut oil, cold pressed in small batches. Use for hair care, skin massage or a healthy kitchen finish."),
  P("mens-leather-jacket", "Men's Leather Jacket", "jackets", 12500, 9999, 12, "1551028719-00167b16eac5", "Premium leather jacket with a warm inner lining, tailored fit and durable stitching. Sizes M to XL.", true),
  P("winter-puffer-jacket", "Winter Puffer Jacket", "jackets", 8500, 6999, 18, "1591047139829-d91aecb6caea", "Lightweight, water-resistant puffer jacket built for northern winters. Hooded, insulated and comfortable."),
  P("premium-cotton-kurta", "Premium Cotton Kurta", "clothes", 3800, 3199, 45, "1521572163474-6864f9cf17ab", "Breathable premium cotton kurta with neat stitching and a comfortable everyday fit."),
  P("classic-shalwar-kameez", "Classic Shalwar Kameez", "clothes", 5200, null, 32, "1583391733956-3750e0ff4e8b", "Classic wash-and-wear shalwar kameez, wrinkle resistant with a clean, smart finish."),
  P("oud-perfume-50ml", "Oud Perfume 50ml", "perfume", 4500, 3799, 22, "1541643600914-78b084683601", "Rich, long-lasting oud perfume with warm woody notes. A premium scent for evenings and occasions.", true),
  P("attar-collection-12ml", "Attar Collection 12ml", "perfume", 2200, null, 40, "1594035910387-fea47794261f", "Alcohol-free concentrated attar with a smooth floral and musk blend. Long lasting on skin and fabric."),
  P("classic-steel-watch", "Classic Steel Watch", "watches", 8900, 7499, 15, "1524805444758-089113d48a6d", "Classic stainless-steel watch with a clean dial, Japanese movement and water-resistant case.", true),
  P("leather-strap-watch", "Leather Strap Watch", "watches", 6500, null, 20, "1523170335258-f5ed11844a49", "Elegant watch with a genuine leather strap and minimalist dial. Pairs with formal and casual wear."),
];

export const FALLBACK_SLIDES: Slide[] = [
  { id: "s1", title: "Premium Shopping From The North", subtitle: "Dry fruits, pure shilajit, natural oils, fashion and more — delivered across Pakistan.", image: img("1506905925346-21bda4d32df4"), buttonText: "Shop Now", link: "/shop" },
  { id: "s2", title: "Pure Gilgit-Baltistan Dry Fruits", subtitle: "Almonds, walnuts and mixed dry fruits, packed fresh at the source.", image: img("1508747703725-719777637510"), buttonText: "Shop Dry Fruits", link: "/shop?category=dry-fruits" },
  { id: "s3", title: "New Season Fashion & Watches", subtitle: "Jackets, clothes, perfume and watches at honest prices.", image: img("1441986300917-64674bd600d8"), buttonText: "Explore Collection", link: "/shop" },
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
  metaDescription: "Shop premium dry fruits, pure shilajit, natural oils, jackets, clothes, perfume and watches online in Pakistan. Cash on Delivery, easy ordering, fast delivery.",
  returnsPolicy: "You can return unused products in original packaging within 7 days of delivery. Contact us on WhatsApp with your order number to start a return. Refunds are processed after we receive and inspect the item. Perishable and opened hygiene products cannot be returned unless they arrive damaged or incorrect.",
  privacyPolicy: "We collect only the information needed to process your order: name, phone number, address and order details. We never sell your data. Your phone number is used for order confirmation and delivery updates only.",
  termsPolicy: "By placing an order you agree to pay the order total on delivery (Cash on Delivery) unless another payment method is arranged with us on WhatsApp. Prices and availability may change; we confirm every order by phone or WhatsApp before dispatch.",
};

export const money = (n: number) => `Rs. ${n.toLocaleString("en-PK")}`;
export const effectivePrice = (p: { price: number; salePrice: number | null }) => p.salePrice ?? p.price;
