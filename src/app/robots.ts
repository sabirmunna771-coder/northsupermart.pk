import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://northsupermart.pk";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/checkout"] },
    sitemap: `${site}/sitemap.xml`,
  };
}
