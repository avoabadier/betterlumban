# BetterLumban

An independent community guide to services, offices and public records in Lumban, Laguna. **Not a website of the Municipality of Lumban, or part of its own "Better Lumban" campaign.**

Built from the finished design in `design/` (see `design/HANDOFF.md`) with React, TypeScript, Vite and Tailwind. Search uses Fuse.js in the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

`dist/` is a plain static site. All data is bundled into it, and each page downloads only the data it shows, so search and filters work with no server or API. The build writes an HTML file for every page, with its own title and description, plus `404.html` for any other address.

When the site has an address, set `SITE_URL` (for example `https://example.org`) as a build variable on the host. The build then adds link-preview images, canonical links and `sitemap.xml`.

## Where things are

| What | Where |
| --- | --- |
| Data (one JSON file per dataset; each record has its own `checked_on`) | `data/*.json` |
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
| Jobs posted for bidding since October 2025, and PhilGEPS's own yearly totals | `data/bid-notices.json`, `data/procurement-totals.json` |
| Records whose listed date looks wrong, with the likely date and why | `data/record-notes.json` |
| Page titles and descriptions for tabs, search results and shared links | `src/lib/page-meta.ts` |
| Filipino wording, by page, looked up by the English text | `data/filipino.json` |
| Language of the page, links and text lookup | `src/lib/i18n.ts`, `src/lib/rich.ts` (text with links in it) |
| Contact email | `src/lib/contact.ts` |
| Privacy, licenses, photo credits and accessibility | `src/pages/SiteInfo.tsx`, `CONTENT-LICENSE.md` |
| Design tokens | `src/index.css` (`@theme`) |

To swap a photo, replace the file in `public/photos/` with one of the same name, and update its credit line in the page that shows it.

News photos and portraits need two files each: `name.webp` (960px or 800px wide) and `name-480.webp` (480px wide), which small slots and phones use.

If the site starts using another outside service, add its address to `CSP` in `vite.config.ts`, or browsers will block it on the built site.

To refresh the data, replace the files in `data/` with new ones in the same shape and rebuild.

## English and Filipino

The Filipino site is at `/fil`, for example `/fil/services`. The switch is at the top of every page, and the address decides the language, so nothing is stored in the browser.

- To change Filipino wording, edit `data/filipino.json`. Keep `{names}` and `<a>` marks as they are in the English.
- To add text to a page, write `t('English text')`, or `rich('Read the <a>source</a>', …)` when it holds a link, then add its Filipino to `data/filipino.json`. Links to other pages of the site need `to('/services')`.
- When the English of a text changes, its Filipino needs the new English as its key. Until then that text shows in English.
- `npm run check:filipino`, which also runs before each build, lists missing and unused wording.
- Text from official documents stays in its original language: record titles, Charter service names, offices, committees, contracts and suppliers.

## Display rules followed

- Missing values show **Not listed**; empty searches show **No matching records** with **Clear filters**.
- Phone numbers and PSGC codes stay strings. Each phone number gets its own call link.
- The municipal catalog lists 12 records twice and dates one 2023 resolution 2026. `src/lib/legislation.ts` combines the repeats and leaves that one out, so 466 entries in `legislation.json` show as 453. The JSON stays as listed.
- Peso amounts keep the precision they were supplied with and are always labelled (Approved budget, Contract cost, Award amount...).
- PhilGEPS writes dates day first (`10/09/2025` is September 10). The Love the Philippines copy swapped day and month on nine Lumban awards, which `procurement-awards.json` corrects and marks with a `note`.
- Repeat postings of one award are listed once. The 2024 list matches the PhilGEPS yearly total to the centavo once its two repeats are counted.
- Project status and progress carry their snapshot date, kept apart from the date BetterLumban last checked the source.
- Actions with no data behind them (Open document, View barangay, View official) stay hidden.
- DPWH and PhilGEPS are credited as the original publishers, and Love the Philippines (https://lovethephilippines.com/data) for its derived data under CC BY 4.0.

## Still open

- Titles: `plain-titles.json` holds short titles for every ordinance and the newest resolutions. Any other record shows its official title in sentence case until one is added. The official wording is always shown when a record is opened.
- Service guides: `service-guides.json` covers 10 of the 139 Charter services. The others show the Charter listing and page link only.
- Contract awards end in September 2025. PhilGEPS's quarterly files since then leave out most suppliers and contract amounts nationwide, and all of them for Lumban. Its dashboard gives only yearly totals (`procurement-totals.json`), so the site lists the bid notices instead (`bid-notices.json`). Check https://philgeps.gov.ph/CmsHomePages/open-data each quarter, or ask the municipality's Bids and Awards Committee.
- General Fund budget for 2025: not among the council's 2,106 listed resolutions or 164 ordinances (checked 2026-12-22). The list skips Resolutions 135 to 143 of 2024. Ask the Sangguniang Bayan or the Municipal Budget Office.
- News post 63 has no photo because its image is broken on the municipal site. Posts 47 and 48 have none because theirs look like stock photos.
- Only the Treasurer's Office has its own numbers, so other service pages show the town hall line.
- Digest signup: hidden until an email provider is chosen.

## License

Code is under the [MIT License](LICENSE). Text written for the site is under CC BY 4.0. Photos, official records and map data have their own terms, listed in [CONTENT-LICENSE.md](CONTENT-LICENSE.md).
