"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma, hasDb } from "./db";
import { getStorefront } from "./data";
import { defaultVariant, variantPrice } from "./fallback";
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
  couponCode: string;
  items: { productId: string; variantId?: string; variantLabel?: string; quantity: number }[];
}) {
  if (!hasDb()) return { ok: false, message: "Online ordering is being set up. Please order on WhatsApp at +92 344 8679256." };
  if (!input.name.trim() || !input.phone.trim() || !input.address.trim() || !input.items.length)
    return { ok: false, message: "Please fill your name, phone, address and add at least one product." };
  const store = await getStorefront();
  if (!store.dbConnected) return { ok: false, message: "Online ordering is being set up. Please order on WhatsApp at +92 344 8679256." };
  // Prices and stock always come from the database variant, never the client.
  const lines = input.items.map((i) => {
    const p = store.products.find((x) => x.id === i.productId);
    if (!p) return null;
    const variant = p.variants.find((v) => v.id === i.variantId)
      ?? p.variants.find((v) => v.label === i.variantLabel)
      ?? defaultVariant(p);
    return {
      productId: p.id, variantId: variant.id, variantLabel: variant.label,
      name: variant.label ? `${p.name} (${variant.label})` : p.name,
      price: variantPrice(variant), quantity: Math.max(1, Math.floor(i.quantity) || 1),
      stock: variant.stock,
    };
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
        items: { create: lines.map(({ stock, variantId, ...l }) => l) },
      },
    });
    for (const l of lines) {
      if (l.variantId) await tx.productVariant.update({ where: { id: l.variantId }, data: { stock: { decrement: l.quantity } } });
      await tx.product.update({ where: { id: l.productId }, data: { stock: { decrement: l.quantity } } });
    }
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
      items: order.items.map((i) => ({ name: i.name, variantLabel: i.variantLabel, price: i.price, quantity: i.quantity })),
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
  // Variant rows from the form: one product, many sizes (250g / 500g / 1kg),
  // each row with its own label, price, optional sale price and stock.
  const labels = fd.getAll("variantLabel").map((v) => String(v).trim());
  const prices = fd.getAll("variantPrice");
  const salePrices = fd.getAll("variantSalePrice");
  const stocks = fd.getAll("variantStock");
  const variants = labels.map((label, i) => ({
    label,
    price: Math.max(0, Math.round(Number(prices[i]) || 0)),
    salePrice: salePrices[i] ? Math.max(0, Math.round(Number(salePrices[i]) || 0)) || null : null,
    stock: Math.max(0, Math.round(Number(stocks[i]) || 0)),
    sortOrder: i,
  })).filter((v) => v.label && v.price > 0);
  if (!variants.length) throw new Error("Add at least one size variant with a price, for example 250g — Rs. 750.");
  const cheapest = [...variants].sort((a, b) => a.price - b.price)[0];
  const data = {
    name, slug: slugify(str(fd, "slug") || name), description: str(fd, "description"),
    // Display/from price and total stock stay in sync with the variants.
    price: cheapest.price, salePrice: cheapest.salePrice,
    stock: variants.reduce((sum, v) => sum + v.stock, 0),
    image: str(fd, "image"),
    gallery: str(fd, "gallery").split("\n").map((x) => x.trim()).filter(Boolean),
    featured: fd.get("featured") === "on", active: fd.get("active") === "on",
    categoryId: str(fd, "categoryId"),
  };
  await prisma.$transaction(async (tx) => {
    const product = id
      ? await tx.product.update({ where: { id }, data })
      : await tx.product.create({ data });
    await tx.productVariant.deleteMany({ where: { productId: product.id } });
    await tx.productVariant.createMany({
      data: variants.map((v) => ({ ...v, productId: product.id })),
    });
  });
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
