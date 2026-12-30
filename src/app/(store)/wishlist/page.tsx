import type { Metadata } from "next";
import { WishlistClient } from "@/components/shop-client";
export const metadata: Metadata = { title: "My Wishlist", description: "Your saved products at North Super Mart." };
export default function WishlistPage() {
  return <div className="wrap page"><span className="eyebrow">Saved Items</span><h1>My Wishlist</h1><WishlistClient /></div>;
}
