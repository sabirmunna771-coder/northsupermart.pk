import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in at /admin/login" }, { status: 401 });
  const type = req.nextUrl.searchParams.get("type") || "orders";
  const d = await getAdminData();
  let csv = "";
  if (type === "products") {
    csv = ["Name,Slug,Category,From Price,Sizes and Prices,Total Stock,Active,Featured",
      ...d.products.map((p: any) => [
        p.name, p.slug, p.category?.name, p.price,
        (p.variants ?? []).map((v: any) => `${v.label}: Rs. ${v.salePrice ?? v.price} (stock ${v.stock})`).join("; "),
        (p.variants ?? []).length ? p.variants.reduce((sum: number, v: any) => sum + v.stock, 0) : p.stock,
        p.active, p.featured,
      ].map(esc).join(","))].join("\n");
  } else {
    csv = ["Order Number,Date,Customer,Phone,City,Address,Items,Subtotal,Discount,Delivery,Total,Coupon,Status",
      ...d.orders.map((o: any) => [
        o.orderNumber, new Date(o.createdAt).toISOString(), o.customerName, o.phone, o.city, o.address,
        o.items.map((i: any) => `${i.name} x${i.quantity}`).join("; "),
        o.subtotal, o.discount, o.delivery, o.total, o.couponCode, o.status,
      ].map(esc).join(","))].join("\n");
  }
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="north-super-mart-${type}.csv"`,
    },
  });
}
