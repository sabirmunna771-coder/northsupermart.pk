"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { placeOrder, submitReview, trackOrder, validateCoupon } from "@/lib/actions";
import { defaultVariant, money, variantPrice, type Product } from "@/lib/fallback";
import { ProductCard, Stars, cartLines, cartSubtotal, useStore } from "./store";

export function ProductDetail({ product, reviews }: {
  product: Product;
  reviews: { id: string; name: string; rating: number; comment: string; createdAt: string }[];
}) {
  const { addToCart, wishlist, toggleWishlist, settings } = useStore();
  const router = useRouter();
  const images = [product.image, ...product.gallery.filter((g) => g !== product.image)].filter(Boolean);
  const [img, setImg] = useState(images[0]);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const [variantId, setVariantId] = useState(defaultVariant(product).id);
  const variant = product.variants.find((v) => v.id === variantId) ?? defaultVariant(product);
  const price = variantPrice(variant);
  const wa = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hello! I want to order ${product.name}${variant.label ? ` (${variant.label})` : ""} x ${qty} (${money(price * qty)}) from North Super Mart.`)}`;
  return (
    <div className="product-layout">
      <div>
        <img className="gallery-main" src={img} alt={product.name} />
        {images.length > 1 && <div className="thumbs">{images.map((g) => <img key={g} src={g} alt="" className={g === img ? "on" : ""} onClick={() => setImg(g)} />)}</div>}
      </div>
      <div>
        <span className="eyebrow">{product.category.name}</span>
        <h1 style={{ margin: "8px 0" }}>{product.name}</h1>
        {product.reviewCount > 0 && <div className="rating"><Stars rating={product.rating} /> <span className="muted">{product.rating.toFixed(1)} ({product.reviewCount} reviews)</span></div>}
        <div className="price" style={{ fontSize: "1.4rem" }}><strong>{money(price)}</strong>{variant.salePrice && <s>{money(variant.price)}</s>}</div>
        {variant.salePrice && <p className="save">You save {money(variant.price - variant.salePrice)}</p>}
        {product.variants.length > 1 && (
          <div className="variant-picker">
            <span className="variant-label">Choose Size</span>
            <div className="variant-row">
              {product.variants.map((v) => (
                <button key={v.id} type="button" disabled={v.stock <= 0}
                  className={`variant-btn ${v.id === variant.id ? "on" : ""}`}
                  onClick={() => { setVariantId(v.id); setQty(1); }}>
                  <strong>{v.label}</strong>
                  <small>{v.stock <= 0 ? "Out of stock" : money(variantPrice(v))}</small>
                </button>
              ))}
            </div>
          </div>
        )}
        <p className={variant.stock > 0 ? "stock-ok" : "stock-out"}>
          {variant.stock > 0 ? `In stock${variant.stock <= 5 ? ` — only ${variant.stock} left` : ""}` : "Out of stock"}
        </p>
        <p className="prose">{product.description}</p>
        <div className="buy-row">
          <span className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b>{qty}</b><button onClick={() => setQty(qty + 1)}>+</button></span>
          <button className="btn green big" disabled={variant.stock <= 0} onClick={() => addToCart(product.id, qty, variant)}>Add to Cart</button>
          <button className="btn gold big" disabled={variant.stock <= 0} onClick={() => { addToCart(product.id, qty, variant); router.push("/checkout"); }}>Buy Now</button>
          <button className="btn ghost" onClick={() => toggleWishlist(product.id)}>{wishlist.includes(product.id) ? "♥ Saved" : "♡ Wishlist"}</button>
        </div>
        <a className="btn wa" href={wa} target="_blank" rel="noreferrer">Order on WhatsApp — {settings.phone1}</a>
        <div className="notice">Cash on Delivery across Pakistan. Free delivery on orders over {money(Number(settings.freeDeliveryThreshold || 5000))}.</div>

        <h2>Customer Reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet. Be the first to review this product.</p>}
        {reviews.map((r) => (
          <div className="review" key={r.id}><Stars rating={r.rating} /> <strong>{r.name}</strong>
            <p style={{ margin: "6px 0" }}>{r.comment}</p><small className="muted">{new Date(r.createdAt).toLocaleDateString("en-PK")}</small></div>
        ))}
        <form className="form panel" style={{ marginTop: 18 }} onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const res = await submitReview(product.id, String(fd.get("name")), Number(fd.get("rating")), String(fd.get("comment")));
          setMsg(res.message); if (res.ok) e.currentTarget.reset();
        }}>
          <h3 style={{ margin: 0 }}>Write a Review</h3>
          <div className="two">
            <label>Your Name<input name="name" required /></label>
            <label>Rating<select name="rating" defaultValue="5"><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Very Good</option><option value="3">★★★ Good</option><option value="2">★★ Fair</option><option value="1">★ Poor</option></select></label>
          </div>
          <label>Comment<textarea name="comment" rows={3} /></label>
          {msg && <div className="success">{msg}</div>}
          <button className="btn green">Submit Review</button>
        </form>
      </div>
    </div>
  );
}

export function CheckoutClient() {
  const { cart, products, settings, setQty, clearCart } = useStore();
  const lines = cartLines(cart, products);
  const subtotal = cartSubtotal(cart, products);
  const [coupon, setCoupon] = useState(""); const [discount, setDiscount] = useState(0);
  const [applied, setApplied] = useState(""); const [msg, setMsg] = useState("");
  const [done, setDone] = useState<{ orderNumber: string; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "", notes: "" });
  useEffect(() => { try { setForm((f) => ({ ...f, ...JSON.parse(localStorage.getItem("nsm_customer") || "{}") })); } catch {} }, []);
  const threshold = Number(settings.freeDeliveryThreshold || 5000);
  const delivery = subtotal - discount >= threshold || subtotal === 0 ? 0 : Number(settings.deliveryCharge || 250);
  const total = subtotal - discount + delivery;
  if (done) return (
    <div className="panel" style={{ maxWidth: 640 }}>
      <h2>Thank you! Your order is confirmed.</h2>
      <p>Order number: <strong>{done.orderNumber}</strong></p>
      <p>Total to pay on delivery: <strong>{money(done.total)}</strong></p>
      <p className="muted">We will confirm your order by phone or WhatsApp before dispatch. Keep your order number to track it.</p>
      <div className="buy-row">
        <a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hello North Super Mart! I just placed order ${done.orderNumber} (${money(done.total)}). Please confirm.`)}`}>Confirm on WhatsApp</a>
        <Link className="btn ghost" href="/track">Track Order</Link>
        <Link className="btn gold" href="/shop">Continue Shopping</Link>
      </div>
    </div>
  );
  if (!lines.length) return <div className="panel"><h3>Your cart is empty</h3><p className="muted">Add some products first.</p><Link className="btn gold" href="/shop">Shop Products</Link></div>;
  return (
    <div className="checkout-layout">
      <form className="form panel" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setMsg("");
        localStorage.setItem("nsm_customer", JSON.stringify(form));
        const res = await placeOrder({ ...form, couponCode: applied, items: lines.map((l) => ({ productId: l.product.id, variantId: l.variant.id, variantLabel: l.variant.label, quantity: l.quantity })) });
        setBusy(false);
        if (res.ok) { clearCart(); setDone({ orderNumber: res.orderNumber!, total: res.total! }); }
        else setMsg(res.message || "Something went wrong. Please try WhatsApp ordering.");
      }}>
        <h2 style={{ margin: 0 }}>Delivery Details</h2>
        <div className="two">
          <label>Full Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Phone / WhatsApp<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="03xx xxxxxxx" /></label>
        </div>
        <label>Complete Address<textarea required rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        <div className="two">
          <label>City<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
          <label>Order Notes (optional)<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        </div>
        <label>Payment Method<select><option>Cash on Delivery</option></select></label>
        {msg && <div className="error">{msg}</div>}
        <button className="btn gold big full" disabled={busy}>{busy ? "Placing Order…" : `Place Order — ${money(total)}`}</button>
        <p className="muted small">Prefer WhatsApp? <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" style={{ fontWeight: 800 }}>Order at {settings.phone1}</a></p>
      </form>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Order Summary</h2>
        {lines.map((l) => (
          <div className="summary-line" key={l.key}>
            <span>{l.product.name}{l.variant.label ? ` (${l.variant.label})` : ""} × {l.quantity}{" "}
              <button type="button" className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => setQty(l.key, l.quantity - 1)}>−</button>{" "}
              <button type="button" className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => setQty(l.key, l.quantity + 1)}>+</button>
            </span><strong>{money(l.unitPrice * l.quantity)}</strong>
          </div>
        ))}
        <div className="summary-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        {discount > 0 && <div className="summary-line"><span>Coupon {applied}</span><span className="save">−{money(discount)}</span></div>}
        <div className="summary-line"><span>Delivery</span><span>{delivery === 0 ? "FREE" : money(delivery)}</span></div>
        <div className="summary-line" style={{ fontSize: "1.15rem" }}><strong>Total</strong><strong>{money(total)}</strong></div>
        <form className="form" style={{ marginTop: 16 }} onSubmit={async (e) => {
          e.preventDefault();
          const res = await validateCoupon(coupon, subtotal);
          setMsg(res.message);
          if (res.ok) { setDiscount(res.discount!); setApplied(res.code!); } else { setDiscount(0); setApplied(""); }
        }}>
          <label>Coupon Code<input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="e.g. NEWYEAR10" /></label>
          <button className="btn ghost">Apply Coupon</button>
        </form>
      </div>
    </div>
  );
}

export function TrackClient() {
  const [result, setResult] = useState<any>(null);
  return (
    <div className="panel" style={{ maxWidth: 640 }}>
      <form className="form" onSubmit={async (e) => {
        e.preventDefault(); const fd = new FormData(e.currentTarget);
        setResult(await trackOrder(String(fd.get("orderNumber")), String(fd.get("phone"))));
      }}>
        <label>Order Number<input name="orderNumber" required placeholder="NSM-XXXXXX" /></label>
        <label>Phone Number<input name="phone" required placeholder="Phone used at checkout" /></label>
        <button className="btn gold">Track Order</button>
      </form>
      {result && !result.ok && <div className="error">{result.message}</div>}
      {result?.ok && (
        <div style={{ marginTop: 20 }}>
          <p>Order <strong>{result.order.orderNumber}</strong> — <span className={`status ${result.order.status}`}>{result.order.status}</span></p>
          {result.order.items.map((i: any, idx: number) => <div className="summary-line" key={idx}><span>{i.name}{i.variantLabel && !i.name.includes(i.variantLabel) ? ` (${i.variantLabel})` : ""} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span></div>)}
          <div className="summary-line"><strong>Total</strong><strong>{money(result.order.total)}</strong></div>
          <p className="muted small">Placed on {new Date(result.order.createdAt).toLocaleString("en-PK")}. Pending → Confirmed → Shipped → Delivered.</p>
        </div>
      )}
    </div>
  );
}

export function WishlistClient() {
  const { wishlist, products, addToCart } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));
  if (!items.length) return <div className="panel"><h3>Your wishlist is empty</h3><p className="muted">Tap the heart on any product to save it here.</p><Link className="btn gold" href="/shop">Browse Products</Link></div>;
  return (
    <>
      <button className="btn green" style={{ marginBottom: 18 }} onClick={() => items.forEach((p) => addToCart(p.id))}>Add All to Cart</button>
      <div className="grid">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </>
  );
}
