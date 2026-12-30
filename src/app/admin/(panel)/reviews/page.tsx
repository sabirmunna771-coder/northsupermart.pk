import { getAdminData } from "@/lib/admin-data";
import { setReviewStatus } from "@/lib/actions";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const d = await getAdminData();
  return (
    <>
      <div className="admin-top"><h1>Reviews</h1><span className="muted">{d.reviews.filter((r: any) => r.status === "Pending").length} pending approval</span></div>
      <DbNotice connected={d.dbConnected} />
      <p className="muted">Customer reviews stay hidden until you approve them. No fake reviews are seeded.</p>
      {d.reviews.length === 0 && <div className="panel"><p className="muted">No reviews yet.</p></div>}
      {d.reviews.map((r: any) => (
        <div className="panel" key={r.id} style={{ marginBottom: 14 }}>
          <span className="stars">{"★".repeat(r.rating)}</span> <strong>{r.name}</strong>{" "}
          <span className={`status ${r.status}`}>{r.status}</span>
          <div className="muted small">{r.product?.name} · {new Date(r.createdAt).toLocaleDateString("en-PK")}</div>
          <p>{r.comment}</p>
          <div style={{ display: "flex", gap: 10 }}>
            {["Approved", "Rejected", "Pending"].filter((s) => s !== r.status).map((s) => (
              <form key={s} action={setReviewStatus}>
                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={s} />
                <button className={s === "Approved" ? "btn green" : "btn ghost"}>{s === "Approved" ? "Approve" : s === "Rejected" ? "Reject" : "Move to Pending"}</button>
              </form>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
