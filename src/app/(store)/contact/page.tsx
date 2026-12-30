import type { Metadata } from "next";
import { getStorefront } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact Us", description: "Contact North Super Mart by phone or WhatsApp: +92 344 8679256, +92 347 5484428." };
export default async function ContactPage() {
  const { settings } = await getStorefront();
  return (
    <div className="wrap page">
      <span className="eyebrow">We Are Here to Help</span><h1>Contact Us</h1>
      <div className="trust">
        <div><strong>Call / WhatsApp</strong><a href={`tel:${settings.phone1.replace(/\s/g, "")}`}>{settings.phone1}</a></div>
        <div><strong>Second Number</strong><a href={`tel:${settings.phone2.replace(/\s/g, "")}`}>{settings.phone2}</a></div>
        <div><strong>WhatsApp Ordering</strong><a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">Chat with North Super Mart</a></div>
        {settings.email && <div><strong>Email</strong><a href={`mailto:${settings.email}`}>{settings.email}</a></div>}
        <div><strong>Location</strong>{settings.address}</div>
        <div><strong>Delivery</strong>Cash on Delivery across Pakistan, 2–5 working days.</div>
      </div>
    </div>
  );
}
