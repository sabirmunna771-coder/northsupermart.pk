import Link from "next/link";
import { getStorefront } from "@/lib/data";
import { effectivePrice, hasSale } from "@/lib/fallback";
import { HeroSlider, ProductCard, SaleBanner } from "@/components/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const store = await getStorefront();
  const featured = store.products.filter((p) => p.featured);
  const premium = [...store.products].filter((p) => effectivePrice(p) >= 1500)
    .sort((a, b) => effectivePrice(b) - effectivePrice(a)).slice(0, 4);
  const onSale = store.products.filter((p) => hasSale(p)).slice(0, 4);
  return (
    <>
      <HeroSlider slides={store.slides} />
      {!store.dbConnected && (
        <div className="wrap"><div className="notice">Welcome to North Super Mart. Our full catalogue is being updated — you can browse products here and order instantly on WhatsApp at <strong>+92 344 8679256</strong>.</div></div>
      )}
      <section className="section wrap">
        <div className="section-head"><div><span className="eyebrow">Collections</span><h2>Shop by Category</h2></div>
          <Link href="/shop" className="btn ghost">View All Products</Link></div>
        <div className="cat-grid">
          {store.categories.map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="cat-card">
              <img src={c.image} alt={c.name} loading="lazy" /><span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {store.banners[0] && <div className="wrap"><SaleBanner banner={store.banners[0]} /></div>}

      <section className="section wrap">
        <div className="section-head"><div><span className="eyebrow">Customer Favourites</span><h2>Featured Products</h2></div></div>
        <div className="grid">{(featured.length ? featured : store.products.slice(0, 4)).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="wrap">
        <div className="section-head"><div><span className="eyebrow">Easy Shopping</span><h2>Shop by Budget</h2></div></div>
        <div className="budget-row">
          <Link href="/shop?max=2000">Under Rs. 2,000</Link>
          <Link href="/shop?max=5000">Under Rs. 5,000</Link>
          <Link href="/shop?min=5000">Rs. 5,000 &amp; Above</Link>
          <Link href="/shop?sale=1">On Sale</Link>
        </div>
      </section>

      {premium.length > 0 && (
        <section className="section wrap">
          <div className="section-head"><div><span className="eyebrow">Best of the North</span><h2>Premium Picks</h2></div></div>
          <div className="grid">{premium.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {onSale.length > 0 && (
        <section className="wrap" style={{ paddingBottom: 10 }}>
          <div className="section-head"><div><span className="eyebrow">Save More</span><h2>On Sale Now</h2></div></div>
          <div className="grid">{onSale.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      <section className="section wrap">
        <div className="trust">
          <div><strong>Cash on Delivery</strong>Pay at your doorstep, anywhere in Pakistan. No advance payment needed.</div>
          <div><strong>Easy WhatsApp Ordering</strong>Order in one tap on WhatsApp at +92 344 8679256.</div>
          <div><strong>Quality Checked</strong>Every product is checked and packed with care before dispatch.</div>
          <div><strong>Easy Returns</strong>7-day return on unused products in original packaging.</div>
        </div>
      </section>
    </>
  );
}
