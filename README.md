# Pharma Guide

An independent medicines reference for Pakistan: search any medicine by
brand or generic name for uses, dosage, side effects, brands and prices.

- **200 generics, 486 SKUs, 196 clinical summaries** (5 Dec 2026)
- Prices in PKR with a clear source label on every row: DRAP-verified,
  Market price, Derived (not verified), To be confirmed, Discontinued.
- 48 pack photos, 14 therapeutic categories, instant search by brand or
  generic name, offline search after the first load (PWA).
- 5 generics carry a "uses in Urdu" section (Azithromycin, Montelukast,
  Omeprazole, Paracetamol, Ciprofloxacin). All other copy is English.

This site is an independent 3rd-party reference. It is not affiliated
with any pharmaceutical company. Manufacturer names appear only as a
small factual line per brand row, showing the DRAP registration holder
where that differs from the seller.

## Deploy (Netlify, git-linked)

1. Push this folder to a Git repository (GitHub, GitLab or Bitbucket).
2. In Netlify: **Add new site → Import an existing project** → pick the
   repository.
3. Build settings: **no build command**, publish directory **`.`**
   (this folder is the site root).
4. Deploy. The live URL works immediately; add a custom domain later
   from **Site settings → Domain management** if wanted.

No build step, no server, no database. `netlify.toml` in this folder
already sets the service-worker and asset cache headers.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site: search-first homepage, category chips, detail pages, lightbox, footer. |
| `data.js` | All data: 200 generics, 486 SKUs with prices and labels, 196 clinical summaries, category map. |
| `app.js` | Search, routing (`#/medicine/<slug>`), detail rendering, dosage tables, lightbox, install prompt. |
| `sw.js` | Service worker (cache `pharma-guide-v1`): app shell, data and photos for offline search. Bump the cache name when shipping new data. |
| `manifest.json` | PWA manifest (name "Pharma Guide", standalone, theme `#0071BC`). |
| `icon.svg`, `icon-192.png`, `icon-512.png` | App icons: the PG monogram (navy rounded square, white PG, orange capsule accent). |
| `assets/pack-photos/` | 50 pack photos (48 batch-1 brands + Ferinject front and flap). |
| `netlify.toml` | Netlify config: publish `.`, no build command, cache headers. |

## Data sources

- **BH core (230 SKUs):** Al Arfeen BARRETTSmart sheet, 1–3 Dec 2026.
- **Competitors:** Searle (168 products) and Continental (88 rows) distributor
  lists, mapped to generics and verified against the DRAP PharmaPrice
  Index (MedInfoBase / Medira / RxAll) and market listings (DVAGO and
  named pharmacies). See `../competitors/`.
- **Clinical summaries:** written from DailyMed / official US and EU
  product labels, at medical-representative standard with dose, route,
  dilution, infusion rate, test dose and max dose where the label gives
  them. Nothing is invented: where a label gives no dose, the summary
  says so openly. See `../summaries/` (S-01..S-16).
- **Pack photos:** DVAGO / pharmacy catalog photos, informational use.
  3 brands have no verifiable photo yet (Mazox, Synibac, Ketobar) and
  show a "Pack photo coming soon" placeholder.

## Update cadence

- **Prices:** re-check weekly, or every 15 days at the latest, against
  the DRAP PharmaPrice Index and DVAGO/market listings. Derived-only
  rows stay labelled "Derived (not verified)" until a real price is
  found; never present a derived figure as an MRP.
- **Summaries:** when a pack leaflet arrives for a flagged item, update
  the matching summary in `../summaries/` and rebuild `data.js`.
- **New companies:** when a new distributor list arrives (Atco is
  awaited), map it the same way (see `../competitor-layer-plan.md`)
  and add its brands under existing generics or as new generic records.

## Rules that must not regress

- No em dashes anywhere in the site copy or data.
- No company branding and no distributor group names in the UI.
- Derived-only prices never show the "Market price" badge.
- Every generic sits in exactly one of the 14 therapeutic categories.
- Titles and meta carry no "Pakistan"; prices stay Pakistan-focused
  and are labelled as such.
