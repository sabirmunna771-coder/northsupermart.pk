import { getAdminData } from "@/lib/admin-data";
import { setOrderStatus } from "@/lib/actions";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default async function OrdersPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Orders</h1><span className="muted">{d.orders.length} orders · {d.orders.filter((o: any) => o.status === "Pending").length} pending</span></div>
      <DbNotice connected={d.dbConnected} />
      {d.orders.length === 0 && <div className="panel"><p className="muted">No orders yet.</p></div>}
      {d.orders.map((o: any) => (
        <div className="panel" key={o.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <strong>{o.orderNumber}</strong> <span className={`status ${o.status}`}>{o.status}</span>
              <div className="muted small">{new Date(o.createdAt).toLocaleString("en-PK")} · {o.paymentMethod}{o.couponCode ? ` · Coupon ${o.couponCode}` : ""}</div>
            </div>
            <strong style={{ fontSize: "1.2rem" }}>{money(o.total)}</strong>
          </div>
          <p style={{ margin: "12px 0" }}>
            <strong>{o.customerName}</strong> · {o.phone}<br />
            {o.address}{o.city ? `, ${o.city}` : ""}{o.notes ? <><br /><span className="muted">Note: {o.notes}</span></> : null}
          </p>
          {o.items.map((i: any) => <div className="summary-line" key={i.id}><span>{i.name}{i.variantLabel && !i.name.includes(i.variantLabel) ? ` (${i.variantLabel})` : ""} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span></div>)}
          <div className="summary-line"><span>Subtotal {money(o.subtotal)} · Discount −{money(o.discount)} · Delivery {o.delivery === 0 ? "FREE" : money(o.delivery)}</span><strong>{money(o.total)}</strong></div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            <a className="btn wa" target="_blank" rel="noreferrer"
              href={`https://wa.me/${o.phone.replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(`Hello ${o.customerName}, this is North Super Mart. Your order ${o.orderNumber} (${money(o.total)}) is ${o.status.toLowerCase()}.`)}`}>
              WhatsApp Customer</a>
            {STATUSES.filter((s) => s !== o.status).map((s) => (
              <form key={s} action={setOrderStatus}>
                <input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value={s} />
                <button className={s === "Cancelled" ? "btn ghost" : "btn green"} style={s === "Cancelled" ? { color: "var(--red)" } : {}}>{s}</button>
              </form>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
