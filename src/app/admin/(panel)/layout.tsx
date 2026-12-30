import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";
import { AdminShell } from "@/components/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Dashboard", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const data = await getAdminData();
  const pending = data.orders.filter((o: any) => o.status === "Pending").length;
  return <AdminShell pendingOrders={pending}>{children}</AdminShell>;
}
