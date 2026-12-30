import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { login } from "@/lib/actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="login-wrap">
      <div className="login-card">
        <img className="logo" src="/images/logo.svg" alt="North Super Mart" />
        <h1>Admin Login</h1>
        <p>Sign in to manage North Super Mart.</p>
        {error === "invalid" && <div className="error">Incorrect username or password.</div>}
        {(error === "setup" || !adminConfigured()) && (
          <div className="notice">
            Admin login is not configured yet. Set <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD_HASH</code> and
            <code> ADMIN_SESSION_SECRET</code> in your environment variables (see README.md), then redeploy.
          </div>
        )}
        <form className="form" action={login}>
          <label>Username<input name="username" required autoComplete="username" /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
          <button className="btn gold full big">Log In to Dashboard</button>
        </form>
      </div>
    </div>
  );
}
