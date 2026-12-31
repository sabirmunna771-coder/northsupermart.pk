# North Super Mart — northsupermart.pk

Premium e-commerce website for North Super Mart: pure honey, dry fruits and cold-pressed
oils (plus shilajit, jackets, clothes, perfume and watches categories for later). Cash on
Delivery, WhatsApp ordering, coupons, reviews, wishlist, order tracking, and a full admin
dashboard. The website is in English only.

- **Storefront:** home slider, New Year Sale banner with countdown, categories, search/filter/sort,
  Shop by Budget, Premium Picks, product pages with gallery and reviews, cart drawer, checkout,
  order tracking, FAQ and policy pages. Mobile has an iPhone-style glossy glass bottom navbar.
- **Admin:** login **only** at `/admin/login` (no admin button anywhere on the storefront).
  Left-sidebar dashboard: sales overview, action center, KPI cards, 7/14/30-day sales chart,
  order pipeline, category performance, top products, recent orders with WhatsApp buttons,
  stock alerts, store-health checklist, CSV export — plus Products, Categories, Orders,
  Coupons, Reviews, Customers, Slider & Banners, Store Settings and SEO & Growth.
- **Stack:** Next.js (App Router, TypeScript) + Prisma + PostgreSQL, ready for Vercel + Neon.

> **Catalogue:** 15 real products from the SEHDAN Organic rate list (honey, dry fruits,
> cold-pressed oils). Each product is **one listing with size variants** — for example
> Beri / Sidr Honey in 250g (Rs. 750), 500g (Rs. 1,500) and 1kg (Rs. 3,000) — never
> separate listings per size. Cards show "From Rs. X"; the product page has size buttons.
> Product **photos are stock placeholders** and variant stock starts at 20 per size:
> replace photos and set real stock in **Admin → Products**. The store email is blank by
> default — add it in **Admin → Store Settings**.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon/Vercel Postgres pooled connection string |
| `ADMIN_USERNAME` | Admin login username |
| `ADMIN_PASSWORD_HASH` | Scrypt hash, generate with `npm run admin:hash -- "your-password"` |
| `ADMIN_SESSION_SECRET` | Long random string, e.g. `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://northsupermart.pk` |

Copy `.env.example` to `.env` for local development. Never commit real secrets.

## Local development

```bash
npm install
cp .env.example .env   # fill in values
npm run db:push        # create tables
npm run db:seed        # 8 categories, 15 real products with size variants, slides, banner, NEWYEAR10, settings
npm run dev
```

Without `DATABASE_URL` the storefront still renders the built-in catalogue (the same 15
real products with variants) and shows a setup notice, so the site never crashes during
setup. If the database is reachable but the variant table does not exist yet, the
storefront falls back to the built-in catalogue instead of crashing — but run
`npm run db:push` (below) so orders and admin saves work against the real database.

## Deployment (Vercel + Neon)

1. **Database:** create a free Postgres database at [neon.tech](https://neon.tech) (or Vercel
   Storage → Postgres). Copy the **pooled** connection string.
2. **Import the repo** at [vercel.com/new](https://vercel.com/new) → select
   `sabirmunna771-coder/northsupermart.pk`. Framework preset: Next.js (auto-detected).
3. **Environment variables:** in the import screen (or Project → Settings → Environment
   Variables) add `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`,
   `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL=https://northsupermart.pk`.
   Generate the password hash locally first:
   `npm run admin:hash -- "your-strong-password"` and paste the printed value.
4. **Deploy.** The build runs `prisma generate && next build`.
5. **Create tables and seed** (from your computer with the same `DATABASE_URL` in `.env`).
   `db:push` creates/updates tables — including the `ProductVariant` table and the
   `variantLabel` column on order items — and `db:seed` loads the real catalogue and
   **deletes the 14 old dummy starter products**. The seed is safe to re-run: it never
   overwrites owner edits to the real products.
   ```bash
   npm install
   npm run db:push
   npm run db:seed
   ```
   **Updating the live site to the variant catalogue:** push the code, let Vercel deploy,
   then run the two commands above against the live `DATABASE_URL` (order matters:
   deploy first, then `db:push`, then `db:seed`). Until `db:push` runs, the storefront
   shows the built-in real catalogue; after seeding, the database holds the same 15
   products and the dummy products are gone.
6. **Custom domain:** Vercel Project → Settings → Domains → add `northsupermart.pk` and
   `www.northsupermart.pk`. At your domain registrar, set the DNS records Vercel shows
   (usually an `A` record for `@` → `76.76.21.21` and a `CNAME` for `www` → `cname.vercel-dns.com`).
   Wait for DNS to verify; HTTPS is automatic.
7. **First login:** open `https://northsupermart.pk/admin/login`, sign in, then:
   - Admin → Products: replace placeholder photos with real ones, set real stock per
     size variant, and add products as one listing with size rows (250g / 500g / 1kg).
   - Admin → Store Settings: add the store email, check delivery charges and phone numbers.
   - Admin → Slider & Banners: update the home slider and sale banner.

## SEO

Built in: per-page metadata, OpenGraph/Twitter cards, JSON-LD (Organization, WebSite search,
Product schema), clean URLs, auto-generated `/sitemap.xml`, and `/robots.txt` (admin/checkout
blocked). Editable homepage meta title/description live in Admin → SEO & Growth.

After launch:
1. Add the site to [Google Search Console](https://search.google.com/search-console),
   verify ownership, submit `https://northsupermart.pk/sitemap.xml`, request indexing.
2. Create a Google Business Profile with photos, hours, phone and website link.
3. Add the website link to Facebook/Instagram profiles; post products weekly with product links.
4. Ask happy customers for Google reviews and on-site product reviews (approved in Admin → Reviews).
5. Share new products and sale banners on WhatsApp Status and social media.
6. List the store on Pakistani business directories with identical name/phone/website.

## Notes

- Orders: customers check out with Cash on Delivery or order on WhatsApp (+92 344 8679256).
  Coupon `NEWYEAR10` = 10% off orders over Rs. 2,000 (editable in Admin → Coupons).
- Reviews are pending until approved in Admin → Reviews. No fake reviews are seeded.
- The logo is embedded as `public/images/logo.svg` (transparent, no background) so the repo
  stays text-only; favicon is `public/images/favicon.svg`.
