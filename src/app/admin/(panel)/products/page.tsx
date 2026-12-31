import { getAdminData } from "@/lib/admin-data";
import { deleteProduct } from "@/lib/actions";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";
import { ProductForm } from "@/components/product-form";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Products</h1><span className="muted">{d.products.length} products</span></div>
      <DbNotice connected={d.dbConnected} />
      <div className="notice">
        Each product is one listing with size variants (for example 250g, 500g and 1kg),
        each size with its own price and stock. Product photos are stock placeholders —
        replace them with your real product photos here.
      </div>
      <ProductForm categories={d.categories} />
      <div className="table-wrap"><table>
        <thead><tr><th>Photo</th><th>Name</th><th>Category</th><th>Sizes &amp; Prices</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>{d.products.map((p: any) => {
          const variants = p.variants ?? [];
          const totalStock = variants.length
            ? variants.reduce((s: number, v: any) => s + v.stock, 0) : p.stock;
          return (
          <tr key={p.id}>
            <td>{p.image && <img src={p.image} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 10 }} />}</td>
            <td><strong>{p.name}</strong><br /><small className="muted">/product/{p.slug}</small></td>
            <td>{p.category?.name}</td>
            <td>{variants.length
              ? variants.map((v: any) => (
                  <div key={v.id}>{v.label} — {v.salePrice ? <>{money(v.salePrice)} <s className="muted">{money(v.price)}</s></> : money(v.price)} <small className="muted">({v.stock} in stock)</small></div>
                ))
              : money(p.price)}</td>
            <td>{totalStock}</td><td>{p.active ? "Active" : "Hidden"}{p.featured ? " · Featured" : ""}</td>
            <td><form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><button className="btn ghost" style={{ color: "var(--red)" }}>Delete</button></form></td>
          </tr>
          );
        })}</tbody>
      </table></div>
      {d.products.map((p: any) => <ProductForm key={p.id} p={p} categories={d.categories} />)}
    </>
  );
}
