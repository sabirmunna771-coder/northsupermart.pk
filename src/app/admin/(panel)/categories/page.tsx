import { getAdminData } from "@/lib/admin-data";
import { deleteCategory, saveCategory } from "@/lib/actions";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

function CategoryForm({ c }: { c?: any }) {
  return (
    <form className="form panel" action={saveCategory} style={{ marginBottom: 16 }}>
      <h3 style={{ margin: 0 }}>{c ? `Edit: ${c.name}` : "Add New Category"}</h3>
      <input type="hidden" name="id" value={c?.id || ""} />
      <div className="two">
        <label>Category Name<input name="name" required defaultValue={c?.name || ""} /></label>
        <label>Slug (URL)<input name="slug" defaultValue={c?.slug || ""} placeholder="auto from name" /></label>
      </div>
      <div className="two">
        <label>Image URL<input name="image" defaultValue={c?.image || ""} placeholder="https://…" /></label>
        <label>Sort Order<input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} /></label>
      </div>
      <button className="btn gold">{c ? "Save Changes" : "Add Category"}</button>
    </form>
  );
}

export default async function CategoriesPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Categories</h1><span className="muted">{d.categories.length} categories</span></div>
      <DbNotice connected={d.dbConnected} />
      <CategoryForm />
      <div className="table-wrap"><table>
        <thead><tr><th>Photo</th><th>Name</th><th>Slug</th><th>Products</th><th></th></tr></thead>
        <tbody>{d.categories.map((c: any) => (
          <tr key={c.id}>
            <td>{c.image && <img src={c.image} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 10 }} />}</td>
            <td><strong>{c.name}</strong></td><td>{c.slug}</td>
            <td>{d.products.filter((p: any) => p.categoryId === c.id).length}</td>
            <td><form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="btn ghost" style={{ color: "var(--red)" }}>Delete</button></form></td>
          </tr>
        ))}</tbody>
      </table></div>
      <p className="muted small">Deleting a category also deletes its products. Move products first if needed.</p>
      {d.categories.map((c: any) => <CategoryForm key={c.id} c={c} />)}
    </>
  );
}
