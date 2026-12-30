import type { Metadata } from "next";
import { TrackClient } from "@/components/shop-client";
export const metadata: Metadata = { title: "Track Your Order", description: "Track your North Super Mart order with your order number and phone." };
export default function TrackPage() {
  return <div className="wrap page"><span className="eyebrow">Order Status</span><h1>Track Your Order</h1><TrackClient /></div>;
}
