import { getAdminData } from "@/lib/admin-data";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const d = await getAdminData();
  const map = new Map<string, any>();
  for (const o of d.orders) {
    const c = map.get(o.phone) || { name: o.customerName, phone: o.phone, city: o.city, orders: 0, spent: 0, last: o.createdAt };
    c.orders += 1; if (o.status !== "Cancelled") c.spent += o.total;
    if (new Date(o.createdAt) > new Date(c.last)) { c.last = o.createdAt; c.name = o.customerName; c.city = o.city; }
    map.set(o.phone, c);
  }
  const customers = [...map.values()].sort((a, b) => b.spent - a.spent);
  return (
    <>
      <div className="admin-top"><h1>Customers</h1><span className="muted">{customers.length} customers from orders</span></div>
      <DbNotice connected={d.dbConnected} />
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Phone</th><th>City</th><th>Orders</th><th>Total Spent</th><th>Last Order</th><th></th></tr></thead>
        <tbody>{customers.map((c) => (
          <tr key={c.phone}><td><strong>{c.name}</strong>{c.orders > 1 ? " ⭐" : ""}</td><td>{c.phone}</td><td>{c.city}</td>
            <td>{c.orders}</td><td>{money(c.spent)}</td><td>{new Date(c.last).toLocaleDateString("en-PK")}</td>
            <td><a className="btn wa" style={{ padding: "6px 14px" }} target="_blank" rel="noreferrer"
              href={`https://wa.me/${c.phone.replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(`Hello ${c.name}, this is North Super Mart. Thank you for shopping with us!`)}`}>WhatsApp</a></td></tr>
        ))}</tbody>
      </table></div>
      {customers.length === 0 && <p className="muted">Customers appear here automatically after their first order. ⭐ = repeat customer.</p>}
    </>
  );
}
