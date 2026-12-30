import { getAdminData } from "@/lib/admin-data";
import { deleteBanner, deleteSlide, saveBanner, saveSlide } from "@/lib/actions";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

function SlideForm({ s }: { s?: any }) {
  return (
    <form className="form panel" action={saveSlide} style={{ marginBottom: 16 }}>
      <h3 style={{ margin: 0 }}>{s ? `Edit Slide: ${s.title}` : "Add Home Slide"}</h3>
      <input type="hidden" name="id" value={s?.id || ""} />
      <div className="two">
        <label>Title<input name="title" required defaultValue={s?.title || ""} /></label>
        <label>Subtitle<input name="subtitle" defaultValue={s?.subtitle || ""} /></label>
      </div>
      <label>Image URL<input name="image" defaultValue={s?.image || ""} placeholder="https://…" /></label>
      <div className="two">
        <label>Button Text<input name="buttonText" defaultValue={s?.buttonText || "Shop Now"} /></label>
        <label>Button Link<input name="link" defaultValue={s?.link || "/shop"} /></label>
      </div>
      <div className="two">
        <label>Sort Order<input name="sortOrder" type="number" defaultValue={s?.sortOrder ?? 0} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={s ? s.active : true} style={{ width: "auto" }} /> Active</label>
      </div>
      {s?.image && <img src={s.image} alt="" style={{ height: 130, objectFit: "cover", borderRadius: 14 }} />}
      <button className="btn gold">{s ? "Save Slide" : "Add Slide"}</button>
    </form>
  );
}

function BannerForm({ b }: { b?: any }) {
  return (
    <form className="form panel" action={saveBanner} style={{ marginBottom: 16 }}>
      <h3 style={{ margin: 0 }}>{b ? `Edit Banner: ${b.title}` : "Add Sale Banner"}</h3>
      <input type="hidden" name="id" value={b?.id || ""} />
      <div className="two">
        <label>Title<input name="title" required defaultValue={b?.title || ""} placeholder="New Year Sale" /></label>
        <label>Subtitle<input name="subtitle" defaultValue={b?.subtitle || ""} /></label>
      </div>
      <label>Image URL<input name="image" defaultValue={b?.image || ""} placeholder="https://…" /></label>
      <div className="two">
        <label>Button Text<input name="buttonText" defaultValue={b?.buttonText || "Shop Sale"} /></label>
        <label>Button Link<input name="link" defaultValue={b?.link || "/shop"} /></label>
      </div>
      <div className="two">
        <label>Countdown Ends (optional)<input name="endsAt" type="datetime-local" defaultValue={b?.endsAt ? new Date(b.endsAt).toISOString().slice(0, 16) : ""} /></label>
        <label>Sort Order<input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} /></label>
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={b ? b.active : true} style={{ width: "auto" }} /> Active</label>
      {b?.image && <img src={b.image} alt="" style={{ height: 130, objectFit: "cover", borderRadius: 14 }} />}
      <button className="btn gold">{b ? "Save Banner" : "Add Banner"}</button>
    </form>
  );
}

export default async function BannersPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Slider &amp; Banners</h1><span className="muted">Home page hero and sale banners</span></div>
      <DbNotice connected={d.dbConnected} />
      <h2>Home Slider</h2>
      <SlideForm />
      {d.slides.map((s: any) => (
        <div key={s.id}>
          <SlideForm s={s} />
          <form action={deleteSlide} style={{ margin: "-6px 0 18px" }}><input type="hidden" name="id" value={s.id} />
            <button className="btn ghost" style={{ color: "var(--red)" }}>Delete Slide: {s.title}</button></form>
        </div>
      ))}
      <h2>Sale Banners (with countdown)</h2>
      <BannerForm />
      {d.banners.map((b: any) => (
        <div key={b.id}>
          <BannerForm b={b} />
          <form action={deleteBanner} style={{ margin: "-6px 0 18px" }}><input type="hidden" name="id" value={b.id} />
            <button className="btn ghost" style={{ color: "var(--red)" }}>Delete Banner: {b.title}</button></form>
        </div>
      ))}
    </>
  );
}
