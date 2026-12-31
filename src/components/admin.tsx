"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/actions";

const NAV = [
  ["/admin", "▦", "Dashboard"],
  ["/admin/products", "🛍", "Products"],
  ["/admin/orders", "▣", "Orders"],
  ["/admin/coupons", "🏷", "Coupons"],
  ["/admin/reviews", "★", "Reviews"],
  ["/admin/customers", "👥", "Customers"],
  ["/admin/categories", "☰", "Categories"],
  ["/admin/banners", "🖼", "Slider & Banners"],
  ["/admin/settings", "⚙", "Store Settings"],
  ["/admin/seo", "🔎", "SEO & Growth"],
] as const;

export function AdminShell({ pendingOrders, children }: { pendingOrders: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="admin-shell">
      <aside className={`sidebar ${open ? "open" : ""} ${collapsed ? "collapsed" : ""}`}>
        <img className="logo" src="/images/logo.svg" alt="North Super Mart" />
        {NAV.map(([href, icon, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            className={pathname === href ? "on" : ""}>
            <span>{icon}</span><span className="label">{label}</span>
            {href === "/admin/orders" && pendingOrders > 0 && <span className="alert-dot">{pendingOrders}</span>}
          </Link>
        ))}
        <div className="spacer" />
        <button onClick={() => setCollapsed(!collapsed)}><span>{collapsed ? "»" : "«"}</span><span className="label">{collapsed ? "Expand" : "Collapse"}</span></button>
        <Link href="/" target="_blank"><span>↗</span><span className="label">View Store</span></Link>
        <form action={logout}><button type="submit"><span>⏻</span><span className="label">Log Out</span></button></form>
      </aside>
      <main className="admin-main">
        <button className="btn ghost menu-btn" onClick={() => setOpen(!open)} style={{ marginBottom: 14 }}>☰ Menu</button>
        {children}
      </main>
    </div>
  );
}

export function DbNotice({ connected }: { connected: boolean }) {
  if (connected) return null;
  return (
    <div className="notice">
      <strong>Database not connected.</strong> Set <code>DATABASE_URL</code> on Vercel, then run
      <code> npm run db:push</code> and <code>npm run db:seed</code>. Until then the storefront shows the built-in
      catalogue and admin changes cannot be saved. See README.md for the full setup guide.
    </div>
  );
}
