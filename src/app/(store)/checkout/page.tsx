import type { Metadata } from "next";
import { CheckoutClient } from "@/components/shop-client";
export const metadata: Metadata = { title: "Checkout", description: "Complete your North Super Mart order with Cash on Delivery." };
export default function CheckoutPage() {
  return <div className="wrap page"><span className="eyebrow">Easy Ordering</span><h1>Checkout</h1><CheckoutClient /></div>;
}
