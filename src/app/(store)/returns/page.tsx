import type { Metadata } from "next";
import { getStorefront } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Returns & Exchange", description: "Returns & Exchange for North Super Mart (northsupermart.pk)." };
export default async function Page() {
  const store = await getStorefront();
  return (
    <div className="wrap page">
      <span className="eyebrow">North Super Mart</span><h1>Returns & Exchange</h1>
      <div className="prose">{store.settings.returnsPolicy.split("\n").map((p, i) => <p key={i}>{p}</p>)}</div>
      <p className="muted">Questions? Call or WhatsApp <strong>+92 344 8679256</strong> or <strong>+92 347 5484428</strong>.</p>
    </div>
  );
}
