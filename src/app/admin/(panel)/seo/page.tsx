import { getAdminData } from "@/lib/admin-data";
import { saveSettings } from "@/lib/actions";
import { DbNotice } from "@/components/admin";
export const dynamic = "force-dynamic";

const OFF_PAGE = [
  "Create a Google Business Profile for North Super Mart and add photos, hours and the website link.",
  "Add the website link to your Facebook and Instagram profiles and post products weekly.",
  "Submit https://northsupermart.pk/sitemap.xml in Google Search Console and request indexing.",
  "Ask happy customers for Google reviews and product reviews on the website.",
  "Publish helpful posts (pure shilajit guide, dry fruit benefits) on Facebook/Instagram linking to product pages.",
  "List the store on Pakistani business directories with the same name, phone and website.",
  "Share every new product and sale banner on WhatsApp Status and social media with the product link.",
  "Keep product names, prices and photos updated — fresh, complete listings rank better.",
];

export default async function SeoPage() {
  const d = await getAdminData();
  const s = d.settings;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://northsupermart.pk";
  return (
    <>
      <div className="admin-top"><h1>SEO &amp; Growth</h1></div>
      <DbNotice connected={d.dbConnected} />
      <form className="form panel" action={saveSettings} style={{ marginBottom: 20 }}>
        <input type="hidden" name="_back" value="/admin/seo" />
        <h2 style={{ margin: 0 }}>On-Page SEO Settings</h2>
        <label>Homepage Meta Title<input name="metaTitle" defaultValue={s.metaTitle} /></label>
        <label>Homepage Meta Description<textarea name="metaDescription" rows={3} defaultValue={s.metaDescription} /></label>
        <button className="btn gold">Save SEO Settings</button>
      </form>
      <div className="panel" style={{ marginBottom: 20 }}>
        <h2 style={{ marginTop: 0 }}>Already Built Into the Website</h2>
        <ul className="prose">
          <li>Per-page titles, meta descriptions, OpenGraph and Twitter cards</li>
          <li>JSON-LD structured data: Organization, WebSite search, and Product schema with price/availability/ratings</li>
          <li>Clean URLs: <code>/shop?category=dry-fruits</code>, <code>/product/gilgit-almonds-500g</code></li>
          <li>Sitemap: <a href="/sitemap.xml" target="_blank" style={{ fontWeight: 800 }}>{site}/sitemap.xml</a> (auto-updates with products)</li>
          <li>Robots: <a href="/robots.txt" target="_blank" style={{ fontWeight: 800 }}>{site}/robots.txt</a> (admin and checkout are blocked from indexing)</li>
          <li>Fast, mobile-first pages with the glossy bottom navbar</li>
        </ul>
      </div>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Off-Page SEO Checklist</h2>
        {OFF_PAGE.map((item) => <p key={item} style={{ margin: "9px 0" }}>⬜ {item}</p>)}
      </div>
    </>
  );
}
