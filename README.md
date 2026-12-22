# BetterLumban

A volunteer-run community guide to services, offices and public records in Lumban, Laguna. **Not the official website of the Municipality of Lumban.**

Built from the finished design in `design/` (see `design/HANDOFF.md`) with React, TypeScript, Vite and Tailwind. Search uses Fuse.js in the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

`dist/` is a plain static site. All data is bundled into it, and each page downloads only the data it shows, so search and filters work with no server or API. `dist/404.html` is a copy of `index.html`, so links like `/services/31` load on static hosts such as GitHub Pages or Netlify.

## Where things are

| What | Where |
| --- | --- |
| Data (one JSON file per dataset; snapshot checked 2026-12-02, service guides and news 2026-12-03) | `data/*.json` |
| Data types and derived lists | `src/lib/data.ts` (small sets), `charter.ts`, `news.ts`, `legislation.ts`, `spending.ts` |
| Peso, date and phone formatting | `src/lib/format.ts` |
| Scroll fade-in and smooth scrolling (Lenis) | `src/lib/motion.ts` |
| Utility bar and header; page body and footer | `src/components/Shell.tsx`; `src/components/Layout.tsx` |
| List of pages, each its own download | `src/routes.ts` |
| Security policy | `vite.config.ts` (`CSP`), with extra headers in `public/_headers` (Cloudflare) and `vercel.json` (Vercel) |
| Tab icons | `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`; raise `?v=` in `index.html` when they change |
| Pages | `src/pages/*.tsx` (markup ported from `design/pages/*.dc.html`) |
| Photos | `public/photos/` |
| News photos and officials' portraits, with credits and source links | `data/photos.json`, `public/photos/news/`, `public/photos/officials/` |
| Short, plain-language titles for ordinances and resolutions, by `municipal_record_id` | `data/plain-titles.json` |
| Short, plain-language titles for DPWH projects, by `dpwh_contract_id` | `data/project-titles.json` |
| Design tokens | `src/index.css` (`@theme`) |

To swap a photo, replace the file in `public/photos/` with one of the same name, and update its credit line in the page that shows it.

News photos and portraits need two files each: `name.webp` (960px or 800px wide) and `name-480.webp` (480px wide), which small slots and phones use.

If the site starts using another outside service, add its address to `CSP` in `vite.config.ts`, or browsers will block it on the built site.

To refresh the data, replace the files in `data/` with new ones in the same shape and rebuild.

## Display rules followed

- Missing values show **Not listed**; empty searches show **No matching records** with **Clear filters**.
- Phone numbers and PSGC codes stay strings. Each phone number gets its own call link.
- Peso amounts keep the precision they were supplied with and are always labelled (Approved budget, Contract cost, Award amount...).
- Project status and progress carry their snapshot date, kept apart from the date BetterLumban last checked the source.
- Actions with no data behind them (Open document, View barangay, View official) stay hidden.
- DPWH and PhilGEPS are credited as the original publishers, and Love the Philippines (https://lovethephilippines.com/data) for its derived data under CC BY 4.0.

## Still open

- News: `news-updates.json` holds 62 municipal posts (checked 2026-12-03). Only 8 have plain-language headlines and summaries; the rest show the headline as posted. Post 63 has no photo because its image is broken on the municipal site; it shows as text only.
- Titles: `plain-titles.json` holds short titles for every ordinance and the newest resolutions. Any other record shows its official title in sentence case until one is added. The official wording is always shown when a record is opened.
- Service guides: `service-guides.json` covers 10 of the 139 Charter services. The others show the Charter listing and page link only.
- Digest signup: hidden until an email provider is chosen.
- Office-by-office contacts: not collected, so each service page shows the town hall line.
- Footer content licence: `[LICENSE]`.
- Filipino translation.
