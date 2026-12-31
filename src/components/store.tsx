"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { defaultVariant, effectivePrice, money, variantPrice, type Banner, type Product, type ProductVariant, type Settings, type Slide } from "@/lib/fallback";

// A cart line is one product in one size variant: the same product in 250g
// and 1kg is two separate lines.
export type CartItem = { id: string; variantId?: string; variantLabel?: string; quantity: number };
export const cartKey = (i: CartItem) => `${i.id}::${i.variantId || i.variantLabel || ""}`;
type StoreCtx = {
  products: Product[]; settings: Settings; cart: CartItem[]; wishlist: string[];
  addToCart: (id: string, qty?: number, variant?: ProductVariant) => void;
  setQty: (key: string, qty: number) => void;
  toggleWishlist: (id: string) => void; clearCart: () => void; openCart: () => void;
};
const Ctx = createContext<StoreCtx>(null as any);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ products, settings, children }: { products: Product[]; settings: Settings; children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("nsm_cart") || "[]"));
      setWishlist(JSON.parse(localStorage.getItem("nsm_wishlist") || "[]"));
    } catch {}
  }, []);
  useEffect(() => { localStorage.setItem("nsm_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("nsm_wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  const value: StoreCtx = {
    products, settings, cart, wishlist,
    addToCart: (id, qty = 1, variant) => {
      const product = products.find((p) => p.id === id);
      const v = variant ?? (product ? defaultVariant(product) : undefined);
      const item: CartItem = { id, variantId: v?.id || undefined, variantLabel: v?.label || undefined, quantity: qty };
      const key = cartKey(item);
      setCart((c) => c.some((i) => cartKey(i) === key)
        ? c.map((i) => cartKey(i) === key ? { ...i, quantity: i.quantity + qty } : i)
        : [...c, item]);
      setDrawer(true);
    },
    setQty: (key, qty) => setCart((c) => qty <= 0 ? c.filter((i) => cartKey(i) !== key) : c.map((i) => cartKey(i) === key ? { ...i, quantity: qty } : i)),
    toggleWishlist: (id) => setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]),
    clearCart: () => setCart([]), openCart: () => setDrawer(true),
  };
  return <Ctx.Provider value={value}>{children}<CartDrawer open={drawer} close={() => setDrawer(false)} /></Ctx.Provider>;
}

export const cartLines = (cart: CartItem[], products: Product[]) =>
  cart.map((i) => {
    const product = products.find((p) => p.id === i.id)!;
    if (!product) return null;
    const variant = product.variants.find((v) => v.id === i.variantId)
      ?? product.variants.find((v) => v.label === i.variantLabel)
      ?? defaultVariant(product);
    return { ...i, key: cartKey(i), product, variant, unitPrice: variantPrice(variant) };
  }).filter(Boolean) as (CartItem & { key: string; product: Product; variant: ProductVariant; unitPrice: number })[];
export const cartSubtotal = (cart: CartItem[], products: Product[]) =>
  cartLines(cart, products).reduce((s, l) => s + l.unitPrice * l.quantity, 0);

function CartDrawer({ open, close }: { open: boolean; close: () => void }) {
  const { cart, products, setQty } = useStore();
  const lines = cartLines(cart, products);
  if (!open) return null;
  return (
    <div className="overlay" onClick={close}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Shopping cart">
        <div className="drawer-head"><h3>Your Cart</h3><button className="icon-btn" onClick={close} aria-label="Close cart">✕</button></div>
        {lines.length === 0 ? <p className="muted pad">Your cart is empty.</p> : lines.map((l) => (
          <div className="cart-line" key={l.key}>
            <img src={l.product.image} alt={l.product.name} />
            <div className="grow"><strong>{l.product.name}{l.variant.label ? ` (${l.variant.label})` : ""}</strong><span>{money(l.unitPrice)}</span>
              <div className="qty"><button onClick={() => setQty(l.key, l.quantity - 1)}>−</button><b>{l.quantity}</b><button onClick={() => setQty(l.key, l.quantity + 1)}>+</button></div>
            </div>
            <strong>{money(l.unitPrice * l.quantity)}</strong>
          </div>
        ))}
        {lines.length > 0 && <>
          <div className="drawer-total"><span>Subtotal</span><strong>{money(cartSubtotal(cart, products))}</strong></div>
          <p className="muted small">Delivery and coupon discount are calculated at checkout.</p>
          <Link href="/checkout" className="btn gold full" onClick={close}>Checkout — Cash on Delivery</Link>
          <Link href="/shop" className="btn ghost full" onClick={close}>Continue Shopping</Link>
        </>}
      </aside>
    </div>
  );
}

export function Header({ categories }: { categories: { slug: string; name: string }[] }) {
  const { cart, wishlist, settings, openCart } = useStore();
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  return (
    <>
      <div className="announcement">{settings.announcement}</div>
      <header className="header">
        <div className="wrap header-row">
          <Link href="/" aria-label="North Super Mart home"><img className="logo" src="/images/logo.svg" alt="North Super Mart — Premium Shopping From The North" /></Link>
          <form className="search" action="/shop"><input name="q" placeholder="Search honey, dry fruits, oils…" aria-label="Search products" /><button>Search</button></form>
          <nav className="header-actions">
            <Link href="/wishlist" aria-label="Wishlist">♡{wishlist.length > 0 && <em>{wishlist.length}</em>}</Link>
            <Link href="/track" aria-label="Track order">▣</Link>
            <button onClick={openCart} aria-label="Open cart">🛒{count > 0 && <em>{count}</em>}</button>
          </nav>
        </div>
        <nav className="wrap cat-nav">
          <Link href="/shop">All Products</Link>
          {categories.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</Link>)}
          <Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link>
        </nav>
      </header>
    </>
  );
}

export function Footer({ categories }: { categories: { slug: string; name: string }[] }) {
  const { settings } = useStore();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <img className="logo footer-logo" src="/images/logo.svg" alt="North Super Mart" />
          <p>Premium Shopping From The North. Quality products from Gilgit-Baltistan and trusted brands, delivered across Pakistan with Cash on Delivery.</p>
        </div>
        <div><h4>Shop</h4>{categories.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</Link>)}</div>
        <div><h4>Help</h4>
          <Link href="/track">Track Your Order</Link><Link href="/faq">Frequently Asked Questions</Link>
          <Link href="/returns">Returns &amp; Exchange</Link><Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link><Link href="/contact">Contact Us</Link>
        </div>
        <div><h4>Contact</h4>
          <a href={`tel:${settings.phone1.replace(/\s/g, "")}`}>{settings.phone1}</a>
          <a href={`tel:${settings.phone2.replace(/\s/g, "")}`}>{settings.phone2}</a>
          <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp Us</a>
          {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
          <span>{settings.address}</span>
        </div>
      </div>
      <div className="wrap footer-bottom">© {new Date().getFullYear()} North Super Mart — northsupermart.pk. All rights reserved.</div>
    </footer>
  );
}

export function MobileNav() {
  const { cart, wishlist, openCart } = useStore();
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <Link href="/"><span>⌂</span>Home</Link>
      <Link href="/shop"><span>▦</span>Shop</Link>
      <button onClick={openCart}><span>🛒</span>Cart{count > 0 && <em>{count}</em>}</button>
      <Link href="/wishlist"><span>♡</span>Wishlist{wishlist.length > 0 && <em>{wishlist.length}</em>}</Link>
      <Link href="/track"><span>▣</span>Orders</Link>
    </nav>
  );
}

export function Stars({ rating }: { rating: number }) {
  return <span className="stars" aria-label={`${rating.toFixed(1)} out of 5 stars`}>{"★".repeat(Math.round(rating))}<span className="stars-off">{"★".repeat(5 - Math.round(rating))}</span></span>;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist, settings } = useStore();
  const price = effectivePrice(product);
  const multi = product.variants.length > 1;
  const cheapest = product.variants.length
    ? [...product.variants].sort((a, b) => variantPrice(a) - variantPrice(b))[0] : null;
  const off = cheapest?.salePrice ? Math.round((1 - cheapest.salePrice / cheapest.price) * 100) : 0;
  const sizes = product.variants.map((v) => v.label).join(" · ");
  const waText = multi
    ? `Hello! I want to order ${product.name} (${sizes}) from North Super Mart. Prices start at ${money(price)}.`
    : `Hello! I want to order ${product.name}${sizes ? ` (${sizes})` : ""} (${money(price)}) from North Super Mart.`;
  const wa = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(waText)}`;
  return (
    <article className="card">
      <Link href={`/product/${product.slug}`} className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
        {off > 0 && <span className="badge">-{off}%</span>}
        {product.stock <= 0 && <span className="badge out">Out of Stock</span>}
        {product.stock > 0 && product.stock <= 5 && <span className="badge low">Only {product.stock} left</span>}
      </Link>
      <button className={`heart ${wishlist.includes(product.id) ? "on" : ""}`} onClick={() => toggleWishlist(product.id)} aria-label="Add to wishlist">♥</button>
      <div className="card-body">
        <span className="card-cat">{product.category.name}</span>
        <Link href={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
        {product.reviewCount > 0 && <div className="rating"><Stars rating={product.rating} /> <small>({product.reviewCount})</small></div>}
        {sizes && <div className="size-chips">{product.variants.map((v) => <span key={v.id}>{v.label}</span>)}</div>}
        <div className="price">
          {multi && <small className="muted">From</small>}
          <strong>{money(price)}</strong>
          {cheapest?.salePrice && <s>{money(cheapest.price)}</s>}
        </div>
        {cheapest?.salePrice && <small className="save">You save {money(cheapest.price - cheapest.salePrice)}</small>}
        <div className="card-actions">
          {multi
            ? <Link href={`/product/${product.slug}`} className="btn green">Choose Size</Link>
            : <button className="btn green" disabled={product.stock <= 0} onClick={() => addToCart(product.id)}>Add to Cart</button>}
          <a className="btn wa" href={wa} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp">WhatsApp</a>
        </div>
      </div>
    </article>
  );
}

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);
  const s = slides[i] ?? slides[0];
  if (!s) return null;
  return (
    <section className="hero">
      {slides.map((sl, idx) => <img key={sl.id} src={sl.image} alt="" className={idx === i ? "hero-img on" : "hero-img"} />)}
      <div className="hero-shade" />
      <div className="wrap hero-content">
        <span className="eyebrow">North Super Mart</span>
        <h1>{s.title}</h1><p>{s.subtitle}</p>
        <Link href={s.link} className="btn gold big">{s.buttonText}</Link>
      </div>
      <div className="hero-dots">{slides.map((sl, idx) => <button key={sl.id} className={idx === i ? "on" : ""} onClick={() => setI(idx)} aria-label={`Slide ${idx + 1}`} />)}</div>
    </section>
  );
}

export function SaleBanner({ banner }: { banner: Banner }) {
  const target = useMemo(() => banner.endsAt ? new Date(banner.endsAt).getTime() : Date.now() + 3 * 24 * 3600 * 1000, [banner.endsAt]);
  const [left, setLeft] = useState(target - Date.now());
  useEffect(() => { const t = setInterval(() => setLeft(target - Date.now()), 1000); return () => clearInterval(t); }, [target]);
  const d = Math.max(0, Math.floor(left / 86400000)), h = Math.max(0, Math.floor(left / 3600000) % 24),
    m = Math.max(0, Math.floor(left / 60000) % 60), sec = Math.max(0, Math.floor(left / 1000) % 60);
  return (
    <section className="sale-banner">
      {banner.image && <img src={banner.image} alt="" />}
      <div className="sale-content">
        <span className="eyebrow light">Limited Time Offer</span>
        <h2>{banner.title}</h2><p>{banner.subtitle}</p>
        <div className="countdown">
          {[[d, "Days"], [h, "Hours"], [m, "Minutes"], [sec, "Seconds"]].map(([v, l]) => (
            <div key={l as string}><strong>{String(v).padStart(2, "0")}</strong><small>{l}</small></div>
          ))}
        </div>
        <Link href={banner.link} className="btn gold">{banner.buttonText}</Link>
      </div>
    </section>
  );
}
