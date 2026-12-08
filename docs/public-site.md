# Public site: SandWeb and Sand Control

Copied from Uniquem (`src/public/sandweb/`, `src/public/sandcontrol/`) and rebranded to Kemko.

| Route | Page |
| --- | --- |
| `/` | Home. A featured SandWeb section sits right under the hero (tote, pitch, four benefits, links to SandWeb, Sand Control and Contact). |
| `/chemicals` | Catalogue. "Sand Control" is category 01 with SandWeb first, linking to its page. SandWeb replaces the old "SandWeb R" entry. |
| `/chemicals/sandweb` | SandWeb product page (`src/public/sandweb/`): hero with the green Kemko tote, inline film, how it works, benefits, vs resin-coated sand, FAQ, lead form. |
| `/sand-control` | Sand Control campaign page (`src/public/sandcontrol/`), in the nav where Careers was: hero with the film in a dialog, problem, why Kemko, approach, FAQ, specialist form. |
| `/careers` | Removed. Redirects (301 in `firebase.json`, and in the client) to `/sand-control`. |

- Copy, FAQs, Service and VideoObject data live in each folder's `content.ts` and feed both the page and the JSON-LD (`src/public/seo.ts`).
- The film (`sand-control-hero-1080p.mp4`, Kemko-branded) and its posters (`sand-control-hero-poster-1920.webp`, `-960.webp`) are in Kemko's Storage bucket `kemko-ca.firebasestorage.app` at `media/sand-control/`. Pages use Firebase download-token URLs, so `storage.rules` stays deny-all.
- Step and card images: `public/images/sandweb/`, `public/images/sand-control/`. Tote: `public/images/products/sandweb-tote.webp`.
- Both lead forms call the existing `submitContactInquiry` callable as a `product` inquiry with `productName` "SandWeb" or "Sand Control"; the well location is prepended to the message.
- The product name is always "SandWeb", never "SandWeb R".

## SEO (canonical host https://kemko.ca)

- **Prerendered pages.** `npm run build` = client build, then an SSR build of `src/entry-server.tsx`, then `scripts/prerender.mjs`. Every public route in `src/public/seo-routes.json` becomes its own HTML file (`dist/index.html`, `dist/operations.html`, `dist/chemicals/sandweb.html`, …) with its title, description, canonical, hreflang (en-CA, en-US, x-default, all the same URL), Open Graph/Twitter tags, JSON-LD, an LCP image preload and the fully rendered page body. `src/main.tsx` hydrates it. Crawlers get everything without JavaScript.
- **Hosting.** `cleanUrls` serves those files. Private roots (`/signin`, `/dashboard`, each mini app route and `/**`) rewrite to `dist/spa.html` (noindex, no analytics). There is no catch-all rewrite, so unknown URLs get `dist/404.html` with a real 404 status. A new mini app needs its rewrite (test enforced).
- **Titles, descriptions, H1s:** `src/public/seo-routes.json` (titles ≤ 60 chars, descriptions ≤ 160, tested in `src/public/seo.test.ts`). Head tags: `headTags()` in `src/public/seo.ts`, shared by the prerender and client-side navigation.
- **Structured data** (`src/public/structuredData.ts`): Organization (areaServed Canada + United States, Calgary address, sales contact point), LocalBusiness (Calgary head office), WebSite, WebPage/ItemPage/CollectionPage/ContactPage, BreadcrumbList, Product (SandWeb, brand and manufacturer Kemko, no price or reviews), Service (SandWeb, sand control), OfferCatalog of the chemical categories (on /chemicals), VideoObject (the film, on /chemicals/sandweb and /sand-control) and FAQPage (the visible FAQs).
- **Sitemap and robots** are generated into `dist/` at build time (`sitemap.xml` with lastmod, hreflang, images and video entries; `robots.txt` pointing at https://kemko.ca/sitemap.xml). Do not add them to `public/`.
- **Social images:** `public/brand/kemko/kemko-og-1200x630.png` (all pages) and `kemko-sandweb-og-1200x630.png` (SandWeb).
- **Analytics:** GA4 property "Kemko" (568293766), web stream "Kemko website", measurement ID `G-G59N83MNNS`. The gtag snippet is in `index.html` between `<!--ga:start-->` and `<!--ga:end-->`; the prerender keeps it on public pages and drops it from `spa.html` and `404.html`. Hits are sent only from kemko.ca / www.kemko.ca and never while a private page is open (`src/public/analytics.ts`). Ad storage and personalization are denied by default; analytics is denied when the browser sends Global Privacy Control. Events: `generate_lead` (contact, SandWeb and sand control forms; marked as a key event) and `video_start` (SandWeb and sand control films).
- **Markets copy:** Kemko sells across Canada and the United States. Basins (Montney, Duvernay, Permian, Eagle Ford, Bakken) are named only as where wells are, never as Kemko offices.
