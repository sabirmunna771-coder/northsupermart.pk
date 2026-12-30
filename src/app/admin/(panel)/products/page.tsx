import { getAdminData } from "@/lib/admin-data";
import { deleteProduct, saveProduct } from "@/lib/actions";
import { money } from "@/lib/fallback";
import { DbNotice } from "@/components/admin";

export const dynamic = "force-dynamic";

function ProductForm({ p, categories }: { p?: any; categories: any[] }) {
  return (
    <form className="form panel" action={saveProduct} style={{ marginBottom: 18 }}>
      <h3 style={{ margin: 0 }}>{p ? `Edit: ${p.name}` : "Add New Product"}</h3>
      <input type="hidden" name="id" value={p?.id || ""} />
      <div className="two">
        <label>Product Name<input name="name" required defaultValue={p?.name || ""} /></label>
        <label>Slug (URL)<input name="slug" defaultValue={p?.slug || ""} placeholder="auto from name" /></label>
      </div>
      <div className="two">
        <label>Category<select name="categoryId" required defaultValue={p?.categoryId || categories[0]?.id}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Stock<input name="stock" type="number" min="0" defaultValue={p?.stock ?? 0} /></label>
      </div>
      <div className="two">
        <label>Price (Rs.)<input name="price" type="number" min="0" required defaultValue={p?.price ?? ""} /></label>
        <label>Sale Price (Rs., optional)<input name="salePrice" type="number" min="0" defaultValue={p?.salePrice ?? ""} /></label>
      </div>
      <label>Featured Image URL<input name="image" defaultValue={p?.image || ""} placeholder="https://…" /></label>
      <label>Gallery Image URLs (one per line)<textarea name="gallery" rows={2} defaultValue={(p?.gallery || []).join("\n")} /></label>
      <label>Description<textarea name="description" rows={3} defaultValue={p?.description || ""} /></label>
      <div style={{ display: "flex", gap: 22 }}>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="featured" defaultChecked={p?.featured} style={{ width: "auto" }} /> Featured</label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={p ? p.active : true} style={{ width: "auto" }} /> Active on store</label>
      </div>
      <button className="btn gold">{p ? "Save Changes" : "Add Product"}</button>
    </form>
  );
}

export default async function ProductsPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Products</h1><span className="muted">{d.products.length} products</span></div>
      <DbNotice connected={d.dbConnected} />
      <div className="notice">Starter prices and photos are placeholders — replace them with your real prices and product photos here.</div>
      <ProductForm categories={d.categories} />
      <div className="table-wrap"><table>
        <thead><tr><th>Photo</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>{d.products.map((p: any) => (
          <tr key={p.id}>
            <td>{p.image && <img src={p.image} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 10 }} />}</td>
            <td><strong>{p.name}</strong><br /><small className="muted">/product/{p.slug}</small></td>
            <td>{p.category?.name}</td>
            <td>{p.salePrice ? <>{money(p.salePrice)} <s className="muted">{money(p.price)}</s></> : money(p.price)}</td>
            <td>{p.stock}</td><td>{p.active ? "Active" : "Hidden"}{p.featured ? " · Featured" : ""}</td>
            <td><form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><button className="btn ghost" style={{ color: "var(--red)" }}>Delete</button></form></td>
          </tr>
        ))}</tbody>
      </table></div>
      {d.products.map((p: any) => <ProductForm key={p.id} p={p} categories={d.categories} />)}
    </>
  );
}
