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
