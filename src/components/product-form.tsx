"use client";
import { useState } from "react";
import { saveProduct } from "@/lib/actions";

type VariantRow = { label: string; price: string; salePrice: string; stock: string };

// One product, many size variants — exactly like the rate list:
// Beri / Sidr Honey with rows 250g, 500g, 1kg, each with its own price.
export function ProductForm({ p, categories }: { p?: any; categories: any[] }) {
  const initial: VariantRow[] = p?.variants?.length
    ? p.variants.map((v: any) => ({
        label: v.label, price: String(v.price),
        salePrice: v.salePrice != null ? String(v.salePrice) : "", stock: String(v.stock),
      }))
    : p
      ? [{ label: "Standard", price: String(p.price ?? ""), salePrice: p.salePrice != null ? String(p.salePrice) : "", stock: String(p.stock ?? 20) }]
      : [
          { label: "250g", price: "", salePrice: "", stock: "20" },
          { label: "500g", price: "", salePrice: "", stock: "20" },
          { label: "1kg", price: "", salePrice: "", stock: "20" },
        ];
  const [rows, setRows] = useState<VariantRow[]>(initial);
  const set = (i: number, key: keyof VariantRow, value: string) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  return (
    <form className="form panel" action={saveProduct} style={{ marginBottom: 18 }}>
      <h3 style={{ margin: 0 }}>{p ? `Edit: ${p.name}` : "Add New Product"}</h3>
      <input type="hidden" name="id" value={p?.id || ""} />
      <div className="two">
        <label>Product Name<input name="name" required defaultValue={p?.name || ""} placeholder="e.g. Beri / Sidr Honey" /></label>
        <label>Slug (URL)<input name="slug" defaultValue={p?.slug || ""} placeholder="auto from name" /></label>
      </div>
      <label>Category<select name="categoryId" required defaultValue={p?.categoryId || categories[0]?.id}>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>

      <div className="variant-editor">
        <strong>Size Variants &amp; Prices</strong>
        <p className="muted small" style={{ margin: "4px 0 10px" }}>
          One product, one row per size — for example 250g, 500g and 1kg, each with its own
          price. The store shows “From” the lowest variant price. Leave a row empty to skip it.
        </p>
        <div className="variant-head"><span>Size</span><span>Price (Rs.)</span><span>Sale Price (optional)</span><span>Stock</span><span /></div>
        {rows.map((row, i) => (
          <div className="variant-edit-row" key={i}>
            <input name="variantLabel" value={row.label} onChange={(e) => set(i, "label", e.target.value)} placeholder="250g" aria-label="Variant size" />
            <input name="variantPrice" type="number" min="0" value={row.price} onChange={(e) => set(i, "price", e.target.value)} placeholder="750" aria-label="Variant price" />
            <input name="variantSalePrice" type="number" min="0" value={row.salePrice} onChange={(e) => set(i, "salePrice", e.target.value)} placeholder="optional" aria-label="Variant sale price" />
            <input name="variantStock" type="number" min="0" value={row.stock} onChange={(e) => set(i, "stock", e.target.value)} aria-label="Variant stock" />
            <button type="button" className="btn ghost" disabled={rows.length <= 1}
              onClick={() => setRows((r) => r.filter((_, idx) => idx !== i))} aria-label="Remove size row">Remove</button>
          </div>
        ))}
        <button type="button" className="btn ghost" style={{ marginTop: 10 }}
          onClick={() => setRows((r) => [...r, { label: "", price: "", salePrice: "", stock: "20" }])}>
          + Add Size
        </button>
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
