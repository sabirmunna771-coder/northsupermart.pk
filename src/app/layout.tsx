import type { Metadata } from "next";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://northsupermart.pk";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "North Super Mart — Premium Shopping From The North", template: "%s | North Super Mart" },
  description: "Shop premium dry fruits, pure shilajit, natural oils, jackets, clothes, perfume and watches online in Pakistan. Cash on Delivery, easy ordering, fast delivery.",
  keywords: ["North Super Mart", "dry fruits Pakistan", "pure shilajit", "Gilgit-Baltistan products", "online shopping Pakistan", "perfume", "watches", "jackets"],
  icons: { icon: "/images/favicon.svg", apple: "/images/favicon.svg" },
  openGraph: {
    type: "website", siteName: "North Super Mart", locale: "en_PK", url: site,
    title: "North Super Mart — Premium Shopping From The North",
    description: "Dry fruits, shilajit, oils, fashion, perfume and watches delivered across Pakistan. Cash on Delivery available.",
    images: ["/images/logo.svg"],
  },
  twitter: { card: "summary_large_image", title: "North Super Mart", description: "Premium Shopping From The North." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "North Super Mart", url: site, logo: `${site}/images/logo.svg`,
        contactPoint: { "@type": "ContactPoint", telephone: "+92-344-8679256", contactType: "customer service", areaServed: "PK" } },
      { "@type": "WebSite", name: "North Super Mart", url: site,
        potentialAction: { "@type": "SearchAction", target: `${site}/shop?q={query}`, "query-input": "required name=query" } },
    ],
  };
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
