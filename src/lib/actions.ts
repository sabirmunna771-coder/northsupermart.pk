"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma, hasDb } from "./db";
import { getStorefront } from "./data";
import { effectivePrice } from "./fallback";
import { SESSION_COOKIE, adminConfigured, isAdmin, makeSession, verifyPassword } from "./auth";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
async function guard() { if (!(await isAdmin())) throw new Error("Please log in at /admin/login"); }
function refresh() { revalidatePath("/", "layout"); }

/* ---------- Storefront ---------- */
export async function validateCoupon(code: string, subtotal: number) {
  const clean = code.trim().toUpperCase();
  if (!clean) return { ok: false, message: "Enter a coupon code." };
  let coupon: any = null;
  if (hasDb()) coupon = await prisma.coupon.findUnique({ where: { code: clean } }).catch(() => null);
  if (!coupon && clean === "NEWYEAR10") coupon = { code: clean, type: "percent", value: 10, minOrder: 2000, active: true, expiresAt: null };
  if (!coupon || !coupon.active) return { ok: false, message: "This coupon code is not valid." };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return { ok: false, message: "This coupon has expired." };
  if (subtotal < coupon.minOrder) return { ok: false, message: `This coupon needs a minimum order of Rs. ${coupon.minOrder.toLocaleString()}.` };
  const discount = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  return { ok: true, code: clean, discount, message: `Coupon applied. You save Rs. ${discount.toLocaleString()}.` };
}

export async function placeOrder(input: {
  name: string; phone: string; address: string; city: string; notes: string;
  couponCode: string; items: { productId: string; quantity: number }[];
}) {
  if (!hasDb()) return { ok: false, message: "Online ordering is being set up. Please order on WhatsApp at +92 344 8679256." };
  if (!input.name.trim() || !input.phone.trim() || !input.address.trim() || !input.items.length)
    return { ok: false, message: "Please fill your name, phone, address and add at least one product." };
  const store = await getStorefront();
  if (!store.dbConnected) return { ok: false, message: "Online ordering is being set up. Please order on WhatsApp at +92 344 8679256." };
  const lines = input.items.map((i) => {
    const p = store.products.find((x) => x.id === i.productId);
    return p ? { productId: p.id, name: p.name, price: effectivePrice(p), quantity: Math.max(1, i.quantity), stock: p.stock } : null;
  }).filter(Boolean) as any[];
  if (!lines.length) return { ok: false, message: "Your cart is empty." };
  const out = lines.find((l) => l.quantity > l.stock);
  if (out) return { ok: false, message: `Only ${out.stock} left in stock for ${out.name}.` };
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const coupon = input.couponCode ? await validateCoupon(input.couponCode, subtotal) : { ok: false, discount: 0, code: "" };
  const discount = coupon.ok ? coupon.discount! : 0;
  const threshold = Number(store.settings.freeDeliveryThreshold || 5000);
  const delivery = subtotal - discount >= threshold ? 0 : Number(store.settings.deliveryCharge || 250);
  const orderNumber = `NSM-${Date.now().toString(36).toUpperCase()}`;
  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.create({
      data: {
        orderNumber, customerName: input.name.trim(), phone: input.phone.trim(),
        address: input.address.trim(), city: input.city.trim(), notes: input.notes.trim(),
        subtotal, discount, delivery, total: subtotal - discount + delivery,
        couponCode: coupon.ok ? coupon.code! : "",
        items: { create: lines.map(({ stock, ...l }) => l) },
      },
    });
    for (const l of lines) await tx.product.update({ where: { id: l.productId }, data: { stock: { decrement: l.quantity } } });
    return o;
  });
  refresh();
  return { ok: true, orderNumber: order.orderNumber, total: order.total };
}

export async function submitReview(productId: string, name: string, rating: number, comment: string) {
  if (!hasDb()) return { ok: false, message: "Reviews open once the store database is connected." };
  if (!name.trim() || rating < 1 || rating > 5) return { ok: false, message: "Please add your name and a star rating." };
  await prisma.review.create({ data: { productId, name: name.trim(), rating, comment: comment.trim() } });
  return { ok: true, message: "Thank you. Your review will appear after admin approval." };
}

export async function trackOrder(orderNumber: string, phone: string) {
  if (!hasDb()) return { ok: false, message: "Order tracking opens once the store database is connected." };
  const order = await prisma.order.findFirst({
    where: { orderNumber: orderNumber.trim().toUpperCase() }, include: { items: true },
  }).catch(() => null);
  const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
  if (!order || digits(order.phone) !== digits(phone)) return { ok: false, message: "No order found for this order number and phone." };
  return {
    ok: true, order: {
      orderNumber: order.orderNumber, status: order.status, total: order.total,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((i) => ({ name: i.name, price: i.price, quantity: i.quantity })),
    },
  };
}

/* ---------- Admin auth ---------- */
export async function login(formData: FormData) {
  const username = String(formData.get("username") || "");
  const password = String(formData.get("password") || "");
  if (!adminConfigured()) redirect("/admin/login?error=setup");
  if (username !== process.env.ADMIN_USERNAME || !verifyPassword(password)) redirect("/admin/login?error=invalid");
  (await cookies()).set(SESSION_COOKIE, makeSession(), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 7 * 24 * 60 * 60,
  });
  redirect("/admin");
}
export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ---------- Admin CRUD ---------- */
const num = (fd: FormData, k: string, d = 0) => { const v = Number(fd.get(k)); return Number.isFinite(v) ? v : d; };
const str = (fd: FormData, k: string) => String(fd.get(k) || "").trim();

export async function saveProduct(fd: FormData) {
  await guard();
  const id = str(fd, "id"); const name = str(fd, "name");
  const data = {
    name, slug: slugify(str(fd, "slug") || name), description: str(fd, "description"),
    price: num(fd, "price"), salePrice: fd.get("salePrice") ? num(fd, "salePrice") : null,
    stock: num(fd, "stock"), image: str(fd, "image"),
    gallery: str(fd, "gallery").split("\n").map((s) => s.trim()).filter(Boolean),
    featured: fd.get("featured") === "on", active: fd.get("active") === "on",
    categoryId: str(fd, "categoryId"),
  };
  if (id) await prisma.product.update({ where: { id }, data });
  else await prisma.product.create({ data });
  refresh(); redirect("/admin/products");
}
export async function deleteProduct(fd: FormData) {
  await guard(); await prisma.product.delete({ where: { id: str(fd, "id") } }); refresh(); redirect("/admin/products");
}
export async function saveCategory(fd: FormData) {
  await guard();
  const id = str(fd, "id"); const name = str(fd, "name");
  const data = { name, slug: slugify(str(fd, "slug") || name), image: str(fd, "image"), sortOrder: num(fd, "sortOrder") };
  if (id) await prisma.category.update({ where: { id }, data }); else await prisma.category.create({ data });
  refresh(); redirect("/admin/categories");
}
export async function deleteCategory(fd: FormData) {
  await guard(); await prisma.category.delete({ where: { id: str(fd, "id") } }); refresh(); redirect("/admin/categories");
}
export async function saveSlide(fd: FormData) {
  await guard();
  const id = str(fd, "id");
  const data = { title: str(fd, "title"), subtitle: str(fd, "subtitle"), image: str(fd, "image"), buttonText: str(fd, "buttonText") || "Shop Now", link: str(fd, "link") || "/shop", active: fd.get("active") === "on", sortOrder: num(fd, "sortOrder") };
  if (id) await prisma.slide.update({ where: { id }, data }); else await prisma.slide.create({ data });
  refresh(); redirect("/admin/banners");
}
export async function deleteSlide(fd: FormData) {
  await guard(); await prisma.slide.delete({ where: { id: str(fd, "id") } }); refresh(); redirect("/admin/banners");
}
export async function saveBanner(fd: FormData) {
  await guard();
  const id = str(fd, "id"); const ends = str(fd, "endsAt");
  const data = { title: str(fd, "title"), subtitle: str(fd, "subtitle"), image: str(fd, "image"), buttonText: str(fd, "buttonText") || "Shop Sale", link: str(fd, "link") || "/shop", active: fd.get("active") === "on", sortOrder: num(fd, "sortOrder"), endsAt: ends ? new Date(ends) : null };
  if (id) await prisma.banner.update({ where: { id }, data }); else await prisma.banner.create({ data });
  refresh(); redirect("/admin/banners");
}
export async function deleteBanner(fd: FormData) {
  await guard(); await prisma.banner.delete({ where: { id: str(fd, "id") } }); refresh(); redirect("/admin/banners");
}
export async function saveCoupon(fd: FormData) {
  await guard();
  const id = str(fd, "id"); const exp = str(fd, "expiresAt");
  const data = { code: str(fd, "code").toUpperCase(), type: str(fd, "type") || "percent", value: num(fd, "value"), minOrder: num(fd, "minOrder"), active: fd.get("active") === "on", expiresAt: exp ? new Date(exp) : null };
  if (id) await prisma.coupon.update({ where: { id }, data }); else await prisma.coupon.create({ data });
  refresh(); redirect("/admin/coupons");
}
export async function deleteCoupon(fd: FormData) {
  await guard(); await prisma.coupon.delete({ where: { id: str(fd, "id") } }); refresh(); redirect("/admin/coupons");
}
export async function setOrderStatus(fd: FormData) {
  await guard();
  await prisma.order.update({ where: { id: str(fd, "id") }, data: { status: str(fd, "status") } });
  refresh(); redirect("/admin/orders");
}
export async function setReviewStatus(fd: FormData) {
  await guard();
  await prisma.review.update({ where: { id: str(fd, "id") }, data: { status: str(fd, "status") } });
  refresh(); redirect("/admin/reviews");
}
export async function saveSettings(fd: FormData) {
  await guard();
  for (const [key, value] of fd.entries()) {
    if (key.startsWith("$")) continue;
    await prisma.setting.upsert({ where: { key }, update: { value: String(value) }, create: { key, value: String(value) } });
  }
  refresh(); redirect(str(fd, "_back") || "/admin/settings");
}
