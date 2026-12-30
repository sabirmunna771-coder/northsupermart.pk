import { getAdminData } from "@/lib/admin-data";
import { deleteCoupon, saveCoupon } from "@/lib/actions";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

function CouponForm({ c }: { c?: any }) {
  return (
    <form className="form panel" action={saveCoupon} style={{ marginBottom: 16 }}>
      <h3 style={{ margin: 0 }}>{c ? `Edit: ${c.code}` : "Create Coupon"}</h3>
      <input type="hidden" name="id" value={c?.id || ""} />
      <div className="two">
        <label>Code<input name="code" required defaultValue={c?.code || ""} placeholder="NEWYEAR10" /></label>
        <label>Type<select name="type" defaultValue={c?.type || "percent"}><option value="percent">Percent %</option><option value="flat">Flat Rs.</option></select></label>
      </div>
      <div className="two">
        <label>Value<input name="value" type="number" min="1" required defaultValue={c?.value ?? 10} /></label>
        <label>Minimum Order (Rs.)<input name="minOrder" type="number" min="0" defaultValue={c?.minOrder ?? 0} /></label>
      </div>
      <div className="two">
        <label>Expires (optional)<input name="expiresAt" type="date" defaultValue={c?.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : ""} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={c ? c.active : true} style={{ width: "auto" }} /> Active</label>
      </div>
      <button className="btn gold">{c ? "Save Changes" : "Create Coupon"}</button>
    </form>
  );
}

export default async function CouponsPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Coupons</h1><span className="muted">{d.coupons.length} coupons</span></div>
      <DbNotice connected={d.dbConnected} />
      <CouponForm />
      <div className="table-wrap"><table>
        <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Status</th><th></th></tr></thead>
        <tbody>{d.coupons.map((c: any) => (
          <tr key={c.id}><td><strong>{c.code}</strong></td>
            <td>{c.type === "percent" ? `${c.value}%` : money(c.value)}</td>
            <td>{money(c.minOrder)}</td><td>{c.active ? "Active" : "Inactive"}</td>
            <td><form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><button className="btn ghost" style={{ color: "var(--red)" }}>Delete</button></form></td></tr>
        ))}</tbody>
      </table></div>
      {d.coupons.map((c: any) => <CouponForm key={c.id} c={c} />)}
    </>
  );
}
