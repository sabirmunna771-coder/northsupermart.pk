import Link from "next/link";
import { getAdminData } from "@/lib/admin-data";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const range = [7, 14, 30].includes(Number((await searchParams).range)) ? Number((await searchParams).range) : 14;
  const d = await getAdminData();
  const orders = d.orders.filter((o: any) => o.status !== "Cancelled");
  const now = new Date(); const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const inDays = (o: any, from: number, to = 0) => {
    const t = new Date(o.createdAt).getTime();
    return t >= startOfDay.getTime() - from * 86400000 && t < startOfDay.getTime() - to * 86400000 + 86400000;
  };
  const sum = (list: any[]) => list.reduce((s, o) => s + o.total, 0);
  const today = orders.filter((o: any) => inDays(o, 0));
  const last7 = orders.filter((o: any) => inDays(o, 6));
  const prev7 = orders.filter((o: any) => inDays(o, 13, 7));
  const trend = prev7.length ? Math.round(((sum(last7) - sum(prev7)) / Math.max(1, sum(prev7))) * 100) : 0;
  const pendingOrders = d.orders.filter((o: any) => o.status === "Pending");
  const pendingReviews = d.reviews.filter((r: any) => r.status === "Pending");
  const totalStock = (p: any) => (p.variants ?? []).length
    ? p.variants.reduce((sum: number, v: any) => sum + v.stock, 0) : p.stock;
  const lowStock = d.products.filter((p: any) => totalStock(p) > 0 && (p.variants ?? []).some((v: any) => v.stock > 0 && v.stock <= 5) || (totalStock(p) > 0 && totalStock(p) <= 5));
  const outStock = d.products.filter((p: any) => totalStock(p) <= 0);
  const noPhoto = d.products.filter((p: any) => !p.image);
  const emptyCats = d.categories.filter((c: any) => !d.products.some((p: any) => p.categoryId === c.id));
  const customers = new Map<string, number>();
  orders.forEach((o: any) => customers.set(o.phone, (customers.get(o.phone) || 0) + 1));
  const repeat = [...customers.values()].filter((n) => n > 1).length;
  const stockValue = d.products.reduce((s: number, p: any) => s + ((p.variants ?? []).length
    ? p.variants.reduce((vs: number, v: any) => vs + (v.salePrice ?? v.price) * v.stock, 0)
    : (p.salePrice ?? p.price) * p.stock), 0);
  const approved = d.reviews.filter((r: any) => r.status === "Approved");
  const avgRating = approved.length ? approved.reduce((s: number, r: any) => s + r.rating, 0) / approved.length : 0;
  const aov = orders.length ? Math.round(sum(orders) / orders.length) : 0;

  const days = Array.from({ length: range }, (_, i) => {
    const date = new Date(startOfDay.getTime() - (range - 1 - i) * 86400000);
    const list = orders.filter((o: any) => new Date(o.createdAt).toDateString() === date.toDateString());
    return { label: date.toLocaleDateString("en-PK", { day: "numeric", month: "short" }), sales: sum(list), count: list.length };
  });
  const maxSales = Math.max(1, ...days.map((x) => x.sales));
  const bestDay = days.reduce((a, b) => (b.sales > a.sales ? b : a), days[0]);

  const pipeline = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map((status) => {
    const list = d.orders.filter((o: any) => o.status === status);
    return { status, count: list.length, revenue: sum(list), pct: d.orders.length ? Math.round((list.length / d.orders.length) * 100) : 0 };
  });
  const catPerf = d.categories.map((c: any) => {
    const items = orders.flatMap((o: any) => o.items).filter((i: any) =>
      d.products.find((p: any) => p.id === i.productId)?.categoryId === c.id);
    return { name: c.name, units: items.reduce((s: number, i: any) => s + i.quantity, 0), revenue: items.reduce((s: number, i: any) => s + i.price * i.quantity, 0) };
  }).sort((a: any, b: any) => b.revenue - a.revenue);
  const topProducts = [...d.products].map((p: any) => {
    const items = orders.flatMap((o: any) => o.items).filter((i: any) => i.productId === p.id);
    return { ...p, units: items.reduce((s: number, i: any) => s + i.quantity, 0), revenue: items.reduce((s: number, i: any) => s + i.price * i.quantity, 0) };
  }).sort((a: any, b: any) => b.units - a.units).slice(0, 5);

  const health = [
    ["Store email added", Boolean(d.settings.email), "/admin/settings"],
    ["All products have photos", noPhoto.length === 0 && d.products.length > 0, "/admin/products"],
    ["No out-of-stock products", outStock.length === 0, "/admin/products"],
    ["Every category has products", emptyCats.length === 0 && d.categories.length > 0, "/admin/categories"],
    ["Home slider is live", d.slides.length > 0, "/admin/banners"],
    ["Sale banner is live", d.banners.length > 0, "/admin/banners"],
    ["At least one coupon active", d.coupons.some((c: any) => c.active), "/admin/coupons"],
    ["SEO title & description set", Boolean(d.settings.metaTitle && d.settings.metaDescription), "/admin/seo"],
  ] as const;
  const healthPct = Math.round((health.filter((h) => h[1]).length / health.length) * 100);

  const actions = [
    [pendingOrders.length, "pending orders to confirm", "/admin/orders"],
    [pendingReviews.length, "reviews waiting for approval", "/admin/reviews"],
    [outStock.length, "products out of stock", "/admin/products"],
    [lowStock.length, "products low on stock", "/admin/products"],
    [noPhoto.length, "products without a photo", "/admin/products"],
    [emptyCats.length, "empty categories", "/admin/categories"],
    [d.settings.email ? 0 : 1, "store email missing in settings", "/admin/settings"],
  ].filter(([n]) => Number(n) > 0) as [number, string, string][];

  return (
    <>
      <div className="admin-top">
        <div><h1>Store Overview</h1><span className="muted">Today: {money(sum(today))} from {today.length} order{today.length === 1 ? "" : "s"}</span></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn ghost" href="/admin/export?type=orders">Export Orders CSV</Link>
          <Link className="btn ghost" href="/admin/export?type=products">Export Products CSV</Link>
          <Link className="btn gold" href="/admin/products">+ Add Product</Link>
        </div>
      </div>
      <DbNotice connected={d.dbConnected} />
      <div className="notice"><strong>Starter catalogue:</strong> seeded product prices and photos are placeholders. Replace them with your real prices and photos in <Link href="/admin/products" style={{ fontWeight: 800 }}>Admin → Products</Link>.</div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>What Needs Attention Today</h2>
        {actions.length === 0 ? <p className="muted">Everything looks good. No pending actions.</p> :
          actions.map(([n, label, href]) => <p key={label}><strong>{n}</strong> {label} — <Link href={href} style={{ fontWeight: 800, color: "var(--pine2)" }}>Fix now →</Link></p>)}
      </div>

      <div className="kpis">
        <div className="kpi"><small>Sales — Last 7 Days</small><strong>{money(sum(last7))}</strong><span className={trend >= 0 ? "up" : "down"}>{trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}% vs previous 7 days</span></div>
        <div className="kpi"><small>Total Orders</small><strong>{d.orders.length}</strong><span className="muted">{pendingOrders.length} pending</span></div>
        <div className="kpi"><small>Average Order Value</small><strong>{money(aov)}</strong><span className="muted">per order</span></div>
        <div className="kpi"><small>Customers</small><strong>{customers.size}</strong><span className="muted">{repeat} repeat customers</span></div>
        <div className="kpi"><small>Stock Value</small><strong>{money(stockValue)}</strong><span className="muted">{d.products.length} products</span></div>
        <div className="kpi"><small>Average Rating</small><strong>{avgRating ? avgRating.toFixed(1) + " ★" : "—"}</strong><span className="muted">{approved.length} approved reviews</span></div>
      </div>

      <div className="admin-grid">
        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0 }}>Sales — Last {range} Days</h2>
            <span>{[7, 14, 30].map((r) => <Link key={r} href={`/admin?range=${r}`} className="btn ghost" style={{ padding: "6px 14px", marginLeft: 6, ...(r === range ? { background: "var(--pine2)", color: "#fff" } : {}) }}>{r}d</Link>)}</span>
          </div>
          <div className="chart">{days.map((x) => <div key={x.label} style={{ height: `${Math.max(3, (x.sales / maxSales) * 100)}%` }} title={`${x.label}: ${money(x.sales)} (${x.count} orders)`} />)}</div>
          <p className="muted small">Best day: {bestDay.label} — {money(bestDay.sales)}. Average: {money(Math.round(days.reduce((s, x) => s + x.sales, 0) / range))}/day.</p>
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Order Pipeline</h2>
          {pipeline.map((p) => <div className="summary-line" key={p.status}><span><span className={`status ${p.status}`}>{p.status}</span> {p.count} ({p.pct}%)</span><strong>{money(p.revenue)}</strong></div>)}
          <h2>Store Health — {healthPct}%</h2>
          {health.map(([label, ok, href]) => <p key={label} style={{ margin: "7px 0" }}>{ok ? "✅" : "⬜"} {label} {!ok && <Link href={href} style={{ fontWeight: 800 }}>Fix →</Link>}</p>)}
        </div>
      </div>

      <div className="admin-grid">
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Recent Orders</h2>
          {d.orders.slice(0, 6).map((o: any) => (
            <div className="summary-line" key={o.id}>
              <span><strong>{o.orderNumber}</strong> — {o.customerName}<br /><small className="muted">{new Date(o.createdAt).toLocaleString("en-PK")}</small></span>
              <span style={{ textAlign: "right" }}><span className={`status ${o.status}`}>{o.status}</span><br /><strong>{money(o.total)}</strong>{" "}
                <a className="btn wa" style={{ padding: "5px 12px" }} target="_blank" rel="noreferrer" href={`https://wa.me/${o.phone.replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(`Hello ${o.customerName}, this is North Super Mart about your order ${o.orderNumber}.`)}`}>WhatsApp</a></span>
            </div>
          ))}
          {d.orders.length === 0 && <p className="muted">No orders yet. Share your store link to get the first order.</p>}
          <Link href="/admin/orders" className="btn ghost" style={{ marginTop: 12 }}>View All Orders</Link>
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Top Selling Products</h2>
          {topProducts.map((p: any) => (
            <div className="summary-line" key={p.id}><span>{p.image && <img src={p.image} alt="" style={{ width: 34, height: 34, objectFit: "cover", borderRadius: 8, verticalAlign: "middle", marginRight: 8 }} />}{p.name}</span><span>{p.units} sold · <strong>{money(p.revenue)}</strong></span></div>
          ))}
          <h2>Category Performance</h2>
          {catPerf.map((c: any) => <div className="summary-line" key={c.name}><span>{c.name}</span><span>{c.units} units · <strong>{money(c.revenue)}</strong></span></div>)}
          <h2>Stock Alerts</h2>
          {[...outStock, ...lowStock].slice(0, 6).map((p: any) => {
            const low = (p.variants ?? []).filter((v: any) => v.stock <= 5);
            return <p key={p.id} style={{ margin: "6px 0" }}>{totalStock(p) <= 0 ? "🔴" : "🟠"} {p.name} — {low.length ? low.map((v: any) => `${v.label}: ${v.stock}`).join(", ") : `${totalStock(p)} in stock`}</p>;
          })}
          {outStock.length + lowStock.length === 0 && <p className="muted">Stock levels look healthy.</p>}
        </div>
      </div>
    </>
  );
}
