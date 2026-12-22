# BetterLumban: design handoff

BetterLumban is a volunteer-run community guide to town services, offices and public records in Lumban, Laguna. It follows the BetterLGU model from BetterGov.ph. **It is not the official website of the Municipality of Lumban**, and every page must say so in the utility bar and footer.

This folder is the finished design. Build the real site from it.

| What | Where |
| --- | --- |
| Live design canvas (all boards, hover and animation working) | https://claude.ai/artifact/WPiHg3pr15dPHHeeh8aDz3 |
| Page mockups (reference markup) | `design/pages/*.dc.html` |
| Logo | `design/assets/logo/betterlumban-mark.svg` |
| Photos | `design/assets/photos/` |
| Which data fills which screen | `design/PROTOTYPE-DATA.md` |

The mockups are design-canvas files, not production code. They load a canvas runtime (`support.js`) that is not included, so they won't run on their own. Read them for exact markup, copy, spacing and colours: `{{holes}}` are data bindings, `<sc-for>` is a loop, `<sc-if>` is a condition, and the `class Component` block at the bottom holds each page's sample data and behaviour. The framework is your choice. Nothing here depends on one.

---

## 1. Pages

| Mockup | Route (suggested) | Purpose |
| --- | --- | --- |
| `home.dc.html` | `/` | Landing page |
| `services.dc.html` | `/services` | Every Citizen's Charter service, searchable and filterable by office |
| `service-guide.dc.html` | `/services/[id]` | One service: what it is, who handles it, Charter page, related services |
| `government.dc.html` | `/government` | Officials, Sangguniang Bayan, offices and hotlines, barangays |
| `ordinances.dc.html` | `/ordinances` | Ordinances and resolutions with search, type and year filters |
| `transparency.dc.html` | `/transparency` | Tabs: budget and finances, projects and programs, procurement awards |
| `about.dc.html` | `/about` | What BetterLumban is, how it works, sources, principles, disclaimer, credits |

### Home, top to bottom
1. **Utility bar** (navy): "Volunteer-run community guide · Not an official website of the Municipality of Lumban", English / Filipino switch.
2. **Header**: logo, "BetterLumban" wordmark, tagline, main nav. Sticky (see §4).
3. **Hero** (revised December 2026, "Rising over Caliraya"; built in `src/components/HomeHero.tsx`):
   - The **Lumban** wordmark stands behind the hills of a full-width Lake Caliraya photo, with the mission line, service search and "Popular" links over the water.
   - Below it, a slim **emergency hotlines strip** (`id="emergency"`): one call link per office and a link to all contacts.
   - This replaces the photo-filled wordmark, the highlights accordion and the hero entrance described in §3 and §4.
4. **Find a service**: 8 Charter section cards (number, name, service count, Charter pages), plus "Open full Charter" and "All services" links.
5. **Lumban in numbers** (`id="glance"`): population, barangays, urban and rural counts; "Population by barangay" bar list in two columns.
6. **Map of Lumban** (`id="map"`, navy band): interactive blue map (see §5).
7. **News and updates** (`id="news"`): one featured post and four list items, then the "Get the Lumban digest" email signup.
8. **Local government**: two official cards and "New from the Sangguniang Bayan" (latest ordinances).
9. **Footer**: about line, Explore, Official sources, Community (About, Report a correction, GitHub, BetterLGU, BetterGov), "Cost to the people of Lumban: ₱0".

### Other pages
Each opens with a navy title area: a photo under a blue gradient veil, breadcrumb, H1, intro and the page's search or filter bar. The body follows on white or `#F6F8FB`. Copy the section order and wording from each mockup.

---

## 2. Design tokens

### Colour
| Token | Hex | Use |
| --- | --- | --- |
| `lake` | `#0B4FB3` | Primary: links, buttons, bars, active states |
| `deep-lake` | `#0B3F8F` | Population card, photo fallbacks, darker fills |
| `night-river` | `#0A2A5E` | Utility bar, map band, footer, headings on light backgrounds |
| `mist` | `#EEF4FD` | Tinted cards, number badges, nav hover, active nav |
| `stitch` | `#8FB0E6` | Focus outline, link underlines, dashed details |
| `ink` | `#0F1B2D` | Body text |
| `slate` | `#4A5A70` | Secondary text |
| `body-strong` | `#2A3A50` | Long-form paragraphs |
| `line` | `#E3E9F2` | Card borders, dividers |
| `line-strong` | `#DCE4EF` / `#C9D6EA` | Inputs, dashed list dividers |
| `surface` | `#F6F8FB` | Alternate section background |
| `on-dark` | `#DCE6F5` / `#B9CCEA` | Text on navy |
| `sun` | `#F5B700` | Accent only (the logo no longer uses it) |
| `notice` | `#FFF8E6` bg, `#F1DFAE` border, `#4A3B26` text | "Not the official website" callout |

### Type
Plus Jakarta Sans, weights 400–800 (Google Fonts).

| Role | Size / weight / tracking |
| --- | --- |
| Home wordmark | `clamp(110px, 18vw, 236px)` / 800 / -0.06em, line-height 0.82 |
| Page H1 | 44px / 700 / -0.02em |
| Section H2 (home) | 38px / 700 / -0.025em (About uses 32px) |
| Card title | 17–18px / 700 |
| Body | 15–18px / 400, line-height 1.55–1.75 |
| Label (eyebrow) | 12px / 700 / 0.14em uppercase. **No underline.** |
| Small print | 11–13px |
| Stat numbers | 40px / 700 / -0.03em, `tabular-nums` |

### Layout
- **Content width:** max 1200px, 24px side padding. Sections use 80–88px of vertical padding.
- **Corner radius:** 8px buttons and inputs; 12px cards; 14–16px panels; 6px pills. The hero highlights are deliberately **square-edged**.
- **Tap targets:** at least 44px; inputs and buttons 46–48px tall.
- **Responsive:** columns use flex-wrap and `auto-fit` grids, so they stack on narrow screens.

### Logo
`assets/logo/betterlumban-mark.svg`, shown at 44px in the header and 48px in the footer (`src/components/LogoMark.tsx`):
- a burda needle, standing as the stem of an L
- its thread, which sweeps down and becomes the water of Lake Caliraya
- a quarter sun with rays in groups of three, in the style of the Philippine flag and the BetterGov.ph logo

One flat colour: `deep-lake` on light backgrounds, white on dark. The "BetterLumban" wordmark beside it uses the same colour. The browser tab icon (`public/favicon.svg`) is a simplified version without the rays, white on a `deep-lake` tile.

The mark does not use the shield, tree or barong from the municipal seal.

---

## 3. Components
- **Header nav:**
  - Links are 10px × 14px padding, 8px radius, 15px/600.
  - The current page gets `aria-current="page"`, a `mist` background and `lake` text at weight 700.
  - Hover: `mist` background, `lake` text.
- **Cards:** white, 1px `line` border, 12px radius. On hover the border turns `stitch` and gets the shadow `0 6px 20px rgba(11,63,143,.08)`, and any arrow icon moves 4px right.
- **Hotline panel:** title with an alert icon and a "source · checked" line. Each number gets its own `tel:` link and an `aria-label` such as "Call LDRRMO at 0965-395-1431".
- **Highlights accordion:** see §4.
- **Stat cards and barangay bars:** see §4.
- **News:**
  - The featured card has a 290px photo area, a category pill, date, title, summary and "Read the official post".
  - List items show category, date, title and "Source: …", separated by dashed lines.
- **Digest signup:** a real `<label>`, an `type="email"` input with `autocomplete="email"`, and a Subscribe button. The provider isn't decided yet.
- **Focus:** every link, button, input and select shows a 3px `stitch` outline with a 2px offset on keyboard focus.
- **Empty and partial data:** follow the "States" section of `PROTOTYPE-DATA.md`:
  - "Not listed" on detail pages; missing fields are left off cards.
  - "No matching records" with "Clear filters".
  - Name money by what it is (Approved budget, Contract cost…).
  - Keep the snapshot date separate from the checked date.

---

## 4. Motion
Everything here is switched off when `prefers-reduced-motion: reduce` is set: content just appears and nothing auto-advances. The one exception is the number count-up, which still runs because it isn't movement.

> **Changed 2026-12-22:** the built site gets its glide from Lenis (`src/lib/motion.ts`) with a plain CSS sticky header, instead of ScrollSmoother, which moved the whole page on every frame. The two bullets below are kept for reference.

- **Smooth scrolling:**
  - GSAP 3.13 ScrollSmoother, with `smooth: 1.2`, `effects: true` and `smoothTouch: 0.1`.
  - Not created when reduced motion is on.
  - In-page anchor links scroll to `top 96px` so the sticky header doesn't cover the target.
- **Sticky header:**
  - `position: sticky; top: 0; z-index: 40`.
  - While ScrollSmoother is active, CSS sticky doesn't work inside its transformed content. Pin the header with ScrollTrigger instead (`pin: true, pinSpacing: false`, from the top of the page to the end of the content).
  - Add `scroll-margin-top: 96px` to anchor targets.
- **Scroll fade-in:**
  - Blocks start at opacity 0 and 28px lower. They animate to 1 and 0 over 900ms (opacity) and 1100ms (transform), using `cubic-bezier(.2,.7,.2,1)`.
  - The trigger is IntersectionObserver with `rootMargin: 0 0 -8% 0`. Each block plays once.
  - Blocks that sit side by side get a 120–160ms stagger.
  - Repeated items in filterable lists reveal **as a whole list**, not item by item, so newly filtered results are never stuck invisible.
  - Tabbed content is never hidden this way.
  - Subpage title areas use this same fade, with no delay.
- **Home hero entrance (slower, on load):**
  - Starts 300ms after load and rises 36px.
  - Opacity takes 1600ms; the transform takes 1900ms with `cubic-bezier(.16,.84,.24,1)`.
  - Order and delays:
    - eyebrow 0ms
    - wordmark 200ms
    - mission 500ms
    - highlights 650ms
    - search 750ms
    - popular links 950ms
    - hotlines 1200ms
- **Wordmark photo fill:**
  - `background-clip: text`, filled with `burda.jpg` under a blue veil (`linear-gradient(rgba(11,63,143,.5), rgba(10,42,94,.62))`).
  - The background slowly pans between 20% 35% and 80% 65% over 26s, back and forth.
  - Browsers without `background-clip: text` fall back to solid `lake`.
- **Highlights accordion:**
  - Each panel is a `<button>` with `aria-pressed`.
  - The active panel uses `flex-grow: 5` and the others `1`, transitioning over 700ms.
  - It moves to the next panel every 6s.
  - Hovering a panel opens it, and autoplay holds while the pointer is over the group.
  - Clicking a panel selects it and stops autoplay.
  - The open panel shows its subtitle and photo credit.
- **Lumban in numbers:**
  - Starts when at least 12% of the section is visible: a 120ms wait, then 1400ms of cubic ease-out.
  - Population and barangays count up from 0 and finish at 75% of that time.
  - Each barangay bar grows from 0 to its length while its figure counts up. Each bar starts 2% later than the one before and takes 68% of the time.
  - Stat cards fade up with a 110ms stagger.
  - It all resets once the section is fully out of view, and replays on return.

---

## 5. Map
- **Library:** MapLibre GL JS 4.7.1, with the OpenFreeMap style `https://tiles.openfreemap.org/styles/positron`. No API key needed.
- **View:**
  - Centred on `[121.4597, 14.2967]` at zoom 12.6, with a minimum of 9 and a maximum of 17.
  - Scroll-wheel zoom and rotation are off, so the page scrolls normally.
  - It loads lazily when it scrolls into view.
- **Blue recolour,** applied in the `load` event (a custom style JSON would be cleaner in production):
  - Background (land): `#1D4FC9`.
  - Water: `#DCE8FA`, with water labels in `#0B3F8F`.
  - Roads: white. Road casings are hidden.
  - Buildings: white at 16%, with a 70% white outline.
  - Boundaries: white at 50%.
  - Other area fills, points of interest and 3D layers: hidden.
  - Labels: white with a land-coloured halo.
- **Controls:** a custom white group at the top right with zoom in, zoom out and reset (eases back to the start view).
- **States:**
  - A "Loading the map of Lumban…" layer over the map until it's ready.
  - If it isn't ready after 15s, show "The map could not load here" with a link to OpenStreetMap.
- **Credit (required):** "Map data © OpenStreetMap contributors · © OpenMapTiles · OpenFreeMap" under the map, plus MapLibre's own compact attribution.

---

## 6. Data
Wire each screen to the files listed in `PROTOTYPE-DATA.md`:

| Screen | Data |
| --- | --- |
| Home: find a service, Services, Service guide | `data/charter-services.json`, `data/citizens-charter.json` |
| Home: numbers; Government: barangays | `data/barangays.json` |
| Home: hotlines; Government: offices and hotlines | `data/contacts.json` |
| Home: local government; Government: officials | `data/officials.json` |
| Home: Sangguniang Bayan list; Ordinances | `data/legislation.json` |
| Transparency: budget | `data/municipal-budget.json`, `data/fiscal-reports.json` |
| Transparency: projects | `data/dpwh-projects.json`, `data/programs-and-funding.json` |
| Transparency: procurement | `data/procurement-awards.json` |
| Home: news | Not collected yet. The posts will come from lumbanlaguna.com or the LGU Facebook page |

The `data/` folder isn't in this project yet. Add it before wiring screens. Until then, the sample values in each mockup's `class Component` block show the intended shape.

---

## 7. Photos
All are from Wikimedia Commons. Show the credit wherever the photo appears.

| File | Credit | Used on |
| --- | --- | --- |
| `burda.jpg` | Valenzuela400, CC BY-SA 4.0 | Home wordmark fill, Burda highlight, Services title |
| `san-sebastian-church.jpg` | Ramon FVelasquez, CC BY-SA 3.0 | Church highlight, Government title |
| `pagsanjan-river.jpg` | Ralff Nestor Nacor, CC BY-SA 4.0 | Ordinances title |
| `lake-caliraya.jpg` | Judgefloro, CC0 | Transparency title; `lake-caliraya-hero.webp` and `lake-caliraya-land.webp` (sky cut out) are made from it for the home hero |
| `embroidery-shop.jpg` | Valenzuela400, CC BY-SA 4.0 | About title |
| `lumbang-tree.jpg` | Craig Franklin, CC BY-SA 3.0 AU | Lumbang Tree highlight. **Taken in Brisbane, not Lumban: replace it with a local photo when one is available.** |

The Burdang Lumban Festival has no photo yet. Its highlight uses a navy panel with a dashed stitch frame until one is found.

---

## 8. Still to fill in
- **Contact:** `[CONTACT EMAIL]` on About.
- **Sources:** `[CONFIRM SOURCES]` for procurement and fiscal reports on About.
- **Digest:** `[CONFIRM SCHEDULE]` for the send day, and choose an email provider.
- **News:** every news item is a placeholder (`[HEADLINE]`, `[DATE]`, `[PHOTO FROM THE OFFICIAL POST]`).
- **Numbers:** urban and rural barangay counts show `[N]`.
- **Ordinances:** `[AUTHOR]` and `[CO-AUTHOR]` names.
- **Projects and procurement:** `[CONTRACT ID]`, `[CONTRACTOR]`, `[SUPPLIER]` and `[EVIDENCE]`.
- **Footer:** `[LICENSE]` for the content licence.
- **Links:** links that point to `#`, including Report a correction, Contribute on GitHub, Send a suggestion, All news, View PSA source and the Filipino switch.
- **Filipino:** the language switch is designed but no translation exists yet.

Credit line already on About: "Made by @avoabadier on GitHub" (https://github.com/avoabadier).
