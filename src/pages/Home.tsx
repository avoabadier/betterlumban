import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type maplibregl from 'maplibre-gl'
import Layout from '../components/Layout'
import { reducedMotion, useReveal } from '../lib/motion'
import {
  barangays, censusYear, charter, charterSections, hotlines, legislation, news, officials, ruralCount,
  serviceById, totalPopulation, urbanCount,
  type NewsUpdate,
} from '../lib/data'
import { fmtDate, nameCase, typeLabel } from '../lib/format'

const HERO = ['hEyebrow', 'hWord', 'hMission', 'hSearch', 'hPopular', 'heroR', 'heroH']
/**
 * Starting view, as Avo framed it: town proper in the middle, Laguna de Bay upper left,
 * Kalayaan upper right, Lake Caliraya on the right, Santa Cruz and Pagsanjan along the bottom.
 * Stored as an area rather than a zoom level so the same area shows at any map size.
 */
const START_VIEW: [[number, number], [number, number]] = [[121.3867, 14.2679], [121.5466, 14.3424]]
/** The box the map may not leave. */
const MAP_LIMIT: [[number, number], [number, number]] = [[121.36, 14.225], [121.672, 14.382]]
const FIT = { padding: 0, duration: 0 }
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

const NEWS_FIRST = 5
const NEWS_STEP = 10

const HIGHLIGHTS = [
  { title: 'Burda', sub: 'Hand embroidery on piña', credit: 'Photo: Valenzuela400, CC BY-SA 4.0', img: '/photos/burda.jpg', alt: 'Piña cloth stretched on an embroidery hoop in Lumban', pos: 'center' },
  { title: 'San Sebastian Parish Church', sub: 'The parish church of Lumban', credit: 'Photo: Ramon FVelasquez, CC BY-SA 3.0', img: '/photos/san-sebastian-church.jpg', alt: 'Facade and bell tower of San Sebastian Parish Church, Lumban', pos: 'center 30%' },
  { title: 'Burdang Lumban Festival', sub: 'Third week of September', credit: 'Photo needed', img: '', alt: '', pos: 'center' },
  { title: 'Lumbang Tree', sub: 'The tree the town is named after', credit: 'Photo: Craig Franklin, CC BY-SA 3.0 AU', img: '/photos/lumbang-tree.jpg', alt: 'A lumbang (candlenut) tree in full leaf', pos: 'center 40%' },
]

/** Short labels for the hotline tiles; anything not listed shows its full name. */
const HOTLINE_LABELS: Record<string, string> = {
  'National Emergency 911': 'National emergency',
  'Lumban Disaster Risk Reduction and Management Office': 'LDRRMO (disaster)',
  'Lumban Municipal Police Station': 'Police (MPS)',
  'Bureau of Fire Protection': 'Fire (BFP)',
  'Lumban Rural Health Unit': 'Rural Health Unit',
  'First Laguna Electric Cooperative (FLECO)': 'FLECO (power)',
}

const POPULAR: [string, number][] = [
  ['Business permit', 31], ['Cedula', 11], ['Birth certificate copy', 25], ["Mayor's clearance", 86],
]

const TODAY = new Date().toISOString().slice(0, 10)

/** A news post as a card: display_headline when present, otherwise the headline (brief). */
function newsCard(n: NewsUpdate | undefined) {
  if (!n) return { cat: '', hasCat: false, date: '', title: '', summary: '', hasSummary: false, source: '', link: '', deadline: '', hasDeadline: false, archived: false }
  const closed = !!n.registration_deadline && n.registration_deadline < TODAY
  return {
    cat: n.category ?? '', hasCat: !!n.category, date: fmtDate(n.published_on),
    title: n.display_headline || n.headline, summary: n.summary ?? '', hasSummary: !!n.summary,
    source: n.source_publisher, link: n.source_url,
    deadline: n.registration_deadline
      ? (closed ? 'Archived · registration closed ' : 'Register by ') + fmtDate(n.registration_deadline)
      : '',
    hasDeadline: !!n.registration_deadline, archived: closed,
  }
}

const ez = (x: number) => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3) }
const initials = (n: string) => { const p = nameCase(n).split(/\s+/); return (p[0][0] + p[p.length - 1][0]).toUpperCase() }

/** Outline Lumban and its 16 barangays, and dim everything outside the municipality. */
function addLumbanOutline(map: maplibregl.Map, fc: GeoJSON.FeatureCollection) {
  const town = fc.features.find((f) => f.properties?.kind === 'municipality')
  if (!town || map.getSource('lumban')) return
  const g = town.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon
  const outers = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((poly) => poly[0])
  const world = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]]
  const mask: GeoJSON.Feature = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [world, ...outers] } }
  map.addSource('lumban', { type: 'geojson', data: fc })
  map.addSource('lumban-mask', { type: 'geojson', data: mask })
  map.addLayer({ id: 'lumban-mask', type: 'fill', source: 'lumban-mask', paint: { 'fill-color': '#0B2A5B', 'fill-opacity': 0.28 } })
  map.addLayer({ id: 'lumban-brgy', type: 'line', source: 'lumban', filter: ['==', ['get', 'kind'], 'barangay'],
    paint: { 'line-color': '#CFE0FF', 'line-width': 1, 'line-opacity': 0.85, 'line-dasharray': [2, 2] } })
  map.addLayer({ id: 'lumban-edge', type: 'line', source: 'lumban', filter: ['==', ['get', 'kind'], 'municipality'],
    paint: { 'line-color': '#FFFFFF', 'line-width': 3 } })
}

type StyleJson = { layers: { id: string; type: string; paint?: Record<string, unknown>; layout?: Record<string, unknown> }[] } & Record<string, unknown>

/**
 * Recolour the OpenFreeMap style to the site's blue before the map is created, and drop
 * the layers we hide anyway. Doing this on the style JSON (instead of after load) saves a
 * full repaint and stops the map downloading and drawing layers nobody sees.
 */
function blueStyle(style: StyleJson): StyleJson {
  const LAND = '#1D4FC9', WATER = '#DCE8FA'
  const layers = style.layers.filter((l) => {
    const water = /water|ocean|lake|river/.test(l.id)
    if (l.type === 'fill-extrusion') return false
    if (l.type === 'fill' && !water && !/building/.test(l.id)) return false
    if (l.type === 'line' && !water && !/boundary|admin/.test(l.id) && /casing/.test(l.id)) return false
    if (l.type === 'symbol' && /poi/.test(l.id)) return false
    return true
  }).map((l) => {
    const water = /water|ocean|lake|river/.test(l.id)
    const paint = { ...(l.paint ?? {}) }
    if (l.type === 'background') paint['background-color'] = LAND
    else if (l.type === 'fill') {
      if (water) { paint['fill-color'] = WATER; paint['fill-outline-color'] = WATER }
      else { paint['fill-color'] = 'rgba(255,255,255,0.16)'; paint['fill-outline-color'] = 'rgba(255,255,255,0.7)' }
    } else if (l.type === 'line') {
      paint['line-color'] = water ? WATER : /boundary|admin/.test(l.id) ? 'rgba(255,255,255,0.5)' : '#FFFFFF'
    } else if (l.type === 'symbol') {
      if (water) { paint['text-color'] = '#0B3F8F'; paint['text-halo-color'] = WATER }
      else { paint['text-color'] = '#FFFFFF'; paint['text-halo-color'] = LAND; paint['text-halo-width'] = 1.4 }
    }
    return { ...l, paint }
  })
  return { ...style, layers }
}

/** Starts downloading MapLibre and the map style once; later calls reuse the same promises. */
type MapLib = typeof maplibregl
let mapAssets: Promise<[MapLib, StyleJson, GeoJSON.FeatureCollection]> | null = null
function loadMapAssets() {
  mapAssets ??= Promise.all([
    import('maplibre-gl').then(async (m) => { await import('maplibre-gl/dist/maplibre-gl.css'); return ((m as unknown as { default?: MapLib }).default ?? m) as MapLib }),
    fetch(MAP_STYLE_URL).then((r) => { if (!r.ok) throw new Error('style ' + r.status); return r.json() as Promise<StyleJson> }).then(blueStyle),
    import('../../data/lumban-boundary.json').then((m) => m.default as unknown as GeoJSON.FeatureCollection),
  ])
  mapAssets.catch(() => { mapAssets = null })
  return mapAssets
}

export default function Home() {
  const rv = useReveal(HERO, 36)
  const navigate = useNavigate()

  /* Highlights accordion: advances every 6s, hover opens a panel and holds, click selects and stops. */
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(() => reducedMotion())
  const hoverHold = useRef(false)
  useEffect(() => {
    const t = setInterval(() => { if (!paused && !hoverHold.current) setActive((a) => (a + 1) % HIGHLIGHTS.length) }, 6000)
    return () => clearInterval(t)
  }, [paused])

  /* Lumban in numbers: count up when 12% visible, reset when fully out of view. */
  const [numbersIn, setNumbersIn] = useState(false)
  const [cp, setCp] = useState(0)
  const raf = useRef(0)
  const counting = useRef(false)
  /* Map: load lazily when it scrolls into view. */
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  const [newsShown, setNewsShown] = useState(NEWS_FIRST)

  useEffect(() => {
    const glance = document.getElementById('glance')
    const mapEl = document.getElementById('lumbanMap')
    let mapTimer = 0
    let cancelled = false
    const initMap = () => {
      if (!mapEl || mapTimer) return
      mapTimer = window.setTimeout(() => setMapFailed((f) => f || !mapRef.current?.loaded()), 15000)
      // MapLibre is large, so it loads only when the map scrolls into view.
      // MapLibre is large, so it loads only when the map is about to scroll into view (or when the browser is idle).
      loadMapAssets().then(([ml, style, boundary]) => {
        if (cancelled || mapRef.current) return
        const map = new ml.Map({
          container: mapEl, style: style as unknown as maplibregl.StyleSpecification,
          bounds: START_VIEW, fitBoundsOptions: FIT, maxBounds: MAP_LIMIT, maxZoom: 17,
          scrollZoom: false, dragRotate: false, pitchWithRotate: false, attributionControl: { compact: true },
          fadeDuration: 0,
        })
        map.touchZoomRotate.disableRotation()
        // Never zoom out much past the starting view.
        map.once('idle', () => map.setMinZoom(Math.max(9, map.getZoom() - 1)))
        map.on('load', () => {
          addLumbanOutline(map, boundary)
          clearTimeout(mapTimer); setMapReady(true); setMapFailed(false)
        })
        map.on('error', () => { if (!map.loaded()) setMapFailed(true) })
        mapRef.current = map
      }).catch(() => setMapFailed(true))
    }
    const countUp = () => {
      let start: number | null = null
      counting.current = true
      setNumbersIn(true)
      const step = (now: number) => {
        if (!counting.current) return
        if (start === null) start = now + 120
        const p = Math.max(0, Math.min(1, (now - start) / 1400))
        setCp(p)
        if (p < 1) raf.current = requestAnimationFrame(step); else counting.current = false
      }
      raf.current = requestAnimationFrame(step)
    }
    const reset = () => { cancelAnimationFrame(raf.current); counting.current = false; setNumbersIn(false); setCp(0) }
    let done = false
    if (typeof IntersectionObserver === 'undefined') { setNumbersIn(true); setCp(1); initMap(); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.12) { if (!counting.current && !done) { done = true; countUp() } }
        else if (!en.isIntersecting) { done = false; reset() }
      })
    }, { threshold: [0, 0.12] })
    if (glance) io.observe(glance)
    // Start the map well before it is on screen, so it is usually ready by the time it is seen.
    const mapIo = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { mapIo.disconnect(); initMap() }
    }, { rootMargin: '1200px 0px' })
    if (mapEl) mapIo.observe(mapEl)
    // Fetch the map code and style in the background once the page has settled.
    const idle = (window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500)))(() => { loadMapAssets() })
    return () => {
      cancelled = true
      io.disconnect(); mapIo.disconnect(); (window.cancelIdleCallback ?? clearTimeout)(idle); cancelAnimationFrame(raf.current); clearTimeout(mapTimer)
      mapRef.current?.remove(); mapRef.current = null
    }
  }, [])

  const ease = ez(cp / 0.75)
  const maxPop = Math.max(...barangays.map((b) => b.population))
  const byPop = [...barangays].sort((a, b) => b.population - a.population)
  const shown = numbersIn || reducedMotion()

  const exec = officials.filter((o) => /^Municipal (Vice )?Mayor$/.test(o.role))
  const latest = [...legislation].sort((a, b) =>
    (b.approved_on ?? '').localeCompare(a.approved_on ?? '') || b.municipal_record_id - a.municipal_record_id).slice(0, 4)

  const v = {
    rv,
    panState: 'running',
    hlEnter: () => { hoverHold.current = true },
    hlLeave: () => { hoverHold.current = false },
    items: HIGHLIGHTS.map((it, i) => {
      const on = i === active
      return {
        ...it, num: '0' + (i + 1), on, off: !on, hasImg: !!it.img, noImg: !it.img,
        pressed: on, grow: on ? 5 : 1, opacity: on ? 1 : 0, scale: on ? 1 : 1.08, dim: on ? 1 : 0.55,
        tabColor: on ? '#0A2A5E' : '#4A5A70', tabLine: on ? '#0B4FB3' : '#DCE4EF',
        pick: () => { setActive(i); setPaused(true) },
        hover: () => setActive(i),
      }
    }),
    onSearch: (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
      navigate(q ? `/services?q=${encodeURIComponent(q)}` : '/services')
    },
    popular: POPULAR.filter(([, id]) => serviceById(id)).map(([label, id]) => ({ label, href: `/services/${id}` })),
    checkedShort: fmtDate(hotlines[0]?.checked_on),
    // One card per office, as in contacts.json; offices with two numbers show both on the same card.
    hotlines: hotlines.map((h) => ({
      name: HOTLINE_LABELS[h.office] ?? h.office,
      // First listed number only; every number is still on the Government page contacts list.
      phones: h.phones.slice(0, 1).map((n, i) => ({ number: n, tel: 'tel:' + n.replace(/[^\d+]/g, ''), sep: i > 0 })),
    })),
    charterPdf: charter.document_url,
    charterSections: charterSections
      .filter((g) => g.audience === 'resident')
      .sort((a, b) => b.items.length - a.items.length || a.num - b.num)
      .slice(0, 8)
      .sort((a, b) => a.num - b.num)
      .map((g, i) => ({ id: g.id, num: g.num, name: g.name, count: g.items.length, pages: g.pages, delay: 80 + i * 70 })),
    barangays: byPop.map((b, i) => {
      const pct = Math.round((b.population / maxPop) * 100)
      const e = ez((cp - i * 0.02) / 0.68)
      return { name: b.name, pop: Math.round(b.population * e).toLocaleString('en-US'), pct, w: Math.round(pct * e * 10) / 10 }
    }),
    censusYear,
    psaUrl: barangays[0]?.source_url,
    popShown: Math.round(totalPopulation * ease).toLocaleString('en-US'),
    brgyShown: Math.round(barangays.length * ease),
    urbanCount, ruralCount,
    riseOp: shown ? 1 : 0,
    riseY: shown ? 0 : 16,
    mapLoadOp: mapReady || mapFailed ? 0 : 1,
    mapFailDisplay: mapFailed ? 'flex' : 'none',
    mapZoomIn: () => mapRef.current?.zoomIn(),
    mapZoomOut: () => mapRef.current?.zoomOut(),
    mapReset: () => mapRef.current?.fitBounds(START_VIEW, { padding: FIT.padding, bearing: 0, duration: 900 }),
    showNews: news.length > 0, noNews: news.length === 0,
    // The digest sign-up has no backend yet, so it stays hidden (brief: hide unsupported actions).
    showDigest: false,
    newsSourceUrl: 'https://www.lumbanlaguna.com',
    newsCoverage: `${news.length} posts from ${fmtDate(news[news.length - 1]?.published_on)} to ${fmtDate(news[0]?.published_on)}. Checked ${fmtDate(news[0]?.checked_on)}.`,
    lead: newsCard(news[0]),
    news: news.slice(1, 1 + newsShown).map(newsCard),
    newsMore: Math.min(NEWS_STEP, Math.max(0, news.length - 1 - newsShown)),
    hasNewsMore: news.length - 1 > newsShown,
    showMoreNews: () => setNewsShown((n) => n + NEWS_STEP),
    officials: exec.map((o) => ({ name: 'Hon. ' + nameCase(o.name), role: o.role, initials: initials(o.name) })),
    ordinances: latest.map((o) => {
      const authors = o.authors.map(nameCase).join(', '), co = o.coauthors.map(nameCase).join(', ')
      return {
        type: typeLabel(o.type, o.number), no: o.number, date: fmtDate(o.approved_on), title: o.title,
        tags: o.tags_as_listed ? [o.tags_as_listed] : [],
        people: authors ? 'Author: ' + authors + (co ? ' · Co-authors: ' + co : '') : '',
        detailsUrl: `/ordinances?q=${encodeURIComponent(o.number)}`,
        canRequest: !!o.request_copy_url, requestUrl: o.request_copy_url,
      }
    }),
  }

  return (
    <Layout pageBg="#FFFFFF">
      <Body v={v} />
    </Layout>
  )
}

// Markup ported from design/pages/home.dc.html
function Body({ v }: { v: any }) {
  return (<>
<section aria-label="Welcome" style={{ background: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "36px 24px 40px", display: "flex", flexDirection: "column", gap: "24px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "28px 36px", alignItems: "stretch" }}><div style={{ flex: "999 1 560px", minWidth: "0", containerType: "inline-size", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "22px" }}>
<div className="reveal-slow" data-rv="hEyebrow" style={{ opacity: v.rv.hEyebrow.o, transform: `translateY(${v.rv.hEyebrow.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px 24px", fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#0B4FB3" }}><span>Bayan ng Lumban · Laguna</span><span style={{ color: "#4A5A70" }}>Embroidery Capital of the Philippines</span></div>
<h1 className="phototype reveal-slow" data-rv="hWord" style={{ opacity: v.rv.hWord.o, transform: `translateY(${v.rv.hWord.y}px)`, transitionDelay: "200ms", margin: "0", fontSize: "clamp(72px, 27cqi, 236px)", lineHeight: "0.82", fontWeight: "800", letterSpacing: "-0.06em", animationPlayState: v.panState }}>Lumban</h1>
<p className="reveal-slow" data-rv="hMission" style={{ opacity: v.rv.hMission.o, transform: `translateY(${v.rv.hMission.y}px)`, transitionDelay: "500ms", margin: "0", fontSize: "24px", lineHeight: "1.38", fontWeight: "600", color: "#0A2A5E", maxWidth: "680px" }}>Town services, offices and public records, made clear. Written by volunteers, always pointing back to official sources.</p>
<form role="search" onSubmit={v.onSearch} className="reveal-slow" data-rv="hSearch" style={{ opacity: v.rv.hSearch.o, transform: `translateY(${v.rv.hSearch.y}px)`, transitionDelay: "750ms", display: "flex", flexWrap: "wrap", gap: "8px", background: "#FFFFFF", padding: "6px", borderRadius: "12px", border: "1px solid #DCE4EF", maxWidth: "560px" }}><label htmlFor="homeSearch" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search services</label><div style={{ flex: "1 1 240px", display: "flex", alignItems: "center", gap: "10px", padding: "0 12px", color: "#4A5A70" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><input id="homeSearch" name="q" type="search" placeholder="Search a service, e.g. business permit" style={{ flex: "1", minWidth: "0", border: "0", outline: "none", background: "transparent", color: "#0F1B2D", font: "inherit", fontSize: "16px", padding: "12px 0" }} /></div><button type="submit" style={{ font: "inherit", fontWeight: "700", fontSize: "15px", background: "#0B4FB3", color: "#FFFFFF", border: "0", borderRadius: "8px", padding: "0 22px", minHeight: "46px", cursor: "pointer" }}>Search</button></form>
<div className="reveal-slow" data-rv="hPopular" style={{ opacity: v.rv.hPopular.o, transform: `translateY(${v.rv.hPopular.y}px)`, transitionDelay: "950ms", display: "flex", flexWrap: "wrap", gap: "6px 18px", alignItems: "center" }}><span style={{ fontSize: "14px", color: "#4A5A70" }}>Popular:</span>{(v.popular || []).map((p: any, i_p: number) => (<Fragment key={i_p}><a href={p.href} style={{ fontSize: "14px", fontWeight: "600", color: "#0B3F8F", textDecoration: "underline", textUnderlineOffset: "4px", textDecorationColor: "#8FB0E6" }}>{p.label}</a></Fragment>))}</div>
</div><div className="reveal-slow" data-rv="heroR" style={{ opacity: v.rv.heroR.o, transform: `translateY(${v.rv.heroR.y}px)`, transitionDelay: "650ms", flex: "1 1 400px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "520px" }}>
<div role="group" aria-label="What Lumban is known for" onMouseEnter={v.hlEnter} onMouseLeave={v.hlLeave} style={{ flex: "1", display: "flex", flexDirection: "column", gap: "4px" }}>
{(v.items || []).map((it: any, i_it: number) => (<Fragment key={i_it}>
<button type="button" className="ease" onClick={it.pick} onMouseEnter={it.hover} aria-pressed={it.pressed} style={{ position: "relative", flexGrow: it.grow, flexBasis: "0", minHeight: "56px", overflow: "hidden", border: "0", padding: "0", margin: "0", cursor: "pointer", textAlign: "left", font: "inherit", background: "#0B3F8F", color: "#FFFFFF" }}>
{it.hasImg ? (<><img src={it.img} alt={it.alt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: it.pos, display: "block" }} /></>) : null}
{it.noImg ? (<><span aria-hidden="true" style={{ position: "absolute", inset: "0", background: "#0B3F8F" }}></span><span aria-hidden="true" style={{ position: "absolute", inset: "10px", border: "2px dashed rgba(255,255,255,0.45)" }}></span></>) : null}
<span aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(10,42,94,0.88) 0%, rgba(10,42,94,0.35) 70%, rgba(10,42,94,0.15) 100%)" }}></span>
<span style={{ position: "absolute", left: "16px", right: "16px", bottom: "12px", display: "flex", flexDirection: "column", gap: "3px" }}>
<span style={{ display: "flex", alignItems: "baseline", gap: "10px" }}><span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.14em", color: "#B9CCEA" }}>{it.num}</span><span style={{ fontSize: "17px", fontWeight: "700" }}>{it.title}</span></span>
{it.on ? (<><span style={{ fontSize: "13px", color: "#DCE6F5" }}>{it.sub}</span><span style={{ fontSize: "11px", color: "#B9CCEA" }}>{it.credit}</span></>) : null}
</span>
</button>
</Fragment>))}
</div>
</div></div>
<div id="emergency" className="reveal-slow" data-rv="heroH" style={{ opacity: v.rv.heroH.o, transform: `translateY(${v.rv.heroH.y}px)`, transitionDelay: "1200ms", display: "flex", flexDirection: "column", gap: "10px", padding: "16px", borderRadius: "14px", background: "#F6F8FB", border: "1px solid #E3E9F2" }}><div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", alignItems: "baseline" }}><span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "16px", fontWeight: "700", color: "#0A2A5E" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}><path d="M12 3l9 16H3z"></path><path d="M12 10v4M12 17v.5"></path></svg>Emergency hotlines</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>{"lumbanlaguna.com · checked "}{v.checkedShort}</span></div><div className="hotline-row" style={{ display: "flex", flexWrap: "nowrap", gap: "6px", overflowX: "auto", scrollbarWidth: "thin" }}>{(v.hotlines || []).map((h: any, i_h: number) => (<Fragment key={i_h}><div role="group" aria-label={h.name} style={{ flex: "none", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "7px", minHeight: "48px", padding: "0 10px", borderRadius: "10px", border: "1px solid #DCE4EF", background: "#FFFFFF", color: "#0B3F8F" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"></path></svg><span style={{ display: "flex", flexDirection: "column", lineHeight: "1.15" }}><span style={{ fontSize: "11px", fontWeight: "600", color: "#4A5A70" }}>{h.name}</span><span style={{ display: "flex", flexWrap: "nowrap", alignItems: "baseline", columnGap: "5px" }}>{(h.phones || []).map((p: any, i_p: number) => (<Fragment key={i_p}>{p.sep ? (<span aria-hidden="true" style={{ color: "#9AA9BE", fontWeight: "400" }}>/</span>) : null}<a href={p.tel} aria-label={`Call ${h.name} at ${p.number}`} style={{ fontSize: "14.5px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: "#0B3F8F", textDecoration: "none", padding: "4px 0" }}>{p.number}</a></Fragment>))}</span></span></div></Fragment>))}</div></div>
</div>
</section>

<section>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "36px" }}>
<div className="reveal" data-rv="svcHead" style={{ opacity: v.rv.svcHead.o, transform: `translateY(${v.rv.svcHead.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<h2 style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>Find a service</h2>
<p style={{ margin: "0", fontSize: "16px", color: "#4A5A70" }}>Every service in the Lumban Citizen's Charter 2026, by Charter section, with the page to read.</p>
</div>
<span style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", alignItems: "center" }}><a href={v.charterPdf} style={{ fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>Open full Charter</a><a href="/services" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>All services{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a></span>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
{(v.charterSections || []).map((c: any, i_c: number) => (<Fragment key={i_c}>
<a className="card reveal" href={`/services#${c.id}`} data-rv="svcCards" style={{ opacity: v.rv.svcCards.o, transform: `translateY(${v.rv.svcCards.y}px)`, transitionDelay: `${c.delay}ms`, display: "flex", flexDirection: "column", gap: "14px", padding: "24px", border: "1px solid #E3E9F2", borderRadius: "12px", textDecoration: "none", color: "#0F1B2D" }}>
<span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#EEF4FD", color: "#0B4FB3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800" }}>{c.num}</span><svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
<span style={{ fontSize: "18px", fontWeight: "700", lineHeight: "1.3" }}>{c.name}</span>
<span style={{ fontSize: "14px", color: "#4A5A70" }}>{c.count}{" services · Charter pages "}{c.pages}</span>
</a>
</Fragment>))}
</div>
</div>
</section>

<section id="glance" style={{ borderTop: "1px solid #E3E9F2" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "32px" }}>
<div className="reveal" data-rv="glHead" style={{ opacity: v.rv.glHead.o, transform: `translateY(${v.rv.glHead.y}px)`, transitionDelay: "0ms", display: "flex", flexDirection: "column", gap: "12px" }}>
<h2 style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>Lumban in numbers</h2>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
<div className="rise" style={{ opacity: v.riseOp, transform: `translateY(${v.riseY}px)`, transitionDelay: "0ms", padding: "22px", borderRadius: "12px", background: "#0B3F8F", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#DCE6F5" }}>Population</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{v.popShown}</span><span style={{ fontSize: "12px", color: "#DCE6F5" }}>{v.censusYear}{" Census · PSA"}</span></div>
<div className="rise" style={{ opacity: v.riseOp, transform: `translateY(${v.riseY}px)`, transitionDelay: "110ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Barangays</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{v.brgyShown}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>PSGC listing</span></div>
<div className="rise" style={{ opacity: v.riseOp, transform: `translateY(${v.riseY}px)`, transitionDelay: "220ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Urban barangays</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{v.urbanCount}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>PSA classification</span></div>
<div className="rise" style={{ opacity: v.riseOp, transform: `translateY(${v.riseY}px)`, transitionDelay: "330ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Rural barangays</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{v.ruralCount}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>PSA classification</span></div>
</div>
<div className="rise" style={{ opacity: v.riseOp, transform: `translateY(${v.riseY}px)`, transitionDelay: "440ms", border: "1px solid #E3E9F2", borderRadius: "14px", padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px 24px", alignItems: "baseline" }}>
<h3 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>Population by barangay</h3>
<span style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "baseline" }}><span style={{ fontSize: "12px", color: "#4A5A70" }}>{v.censusYear}{" census · PSA"}</span><a href={v.psaUrl} style={{ fontSize: "13px", fontWeight: "700", textDecoration: "none" }}>View PSA source</a></span>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "12px 56px" }}>
{(v.barangays || []).map((b: any, i_b: number) => (<Fragment key={i_b}>
<a href="/government#barangays" aria-label={`View barangay ${b.name}`} style={{ display: "grid", gridTemplateColumns: "170px minmax(0, 1fr) 52px", gap: "14px", alignItems: "center", fontSize: "14px", color: "#0F1B2D", textDecoration: "none" }}>
<span style={{ fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.name}</span>
<span style={{ height: "6px", borderRadius: "3px", background: "#EEF4FD", overflow: "hidden" }}><span className="bar" style={{ display: "block", height: "6px", borderRadius: "3px", background: "#0B4FB3", width: `${b.w}%` }}></span></span>
<span style={{ textAlign: "right", color: "#4A5A70", fontVariantNumeric: "tabular-nums" }}>{b.pop}</span>
</a>
</Fragment>))}
</div>
</div>
</div>
</section>

<section id="map" aria-labelledby="mapTitle" style={{ background: "#0A2A5E", color: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "28px" }}>
<div className="reveal" data-rv="mapHead" style={{ opacity: v.rv.mapHead.o, transform: `translateY(${v.rv.mapHead.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "660px" }}>
<h2 id="mapTitle" style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>Map of Lumban</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#B9CCEA" }}>Sixteen barangays between the Pagsanjan River and the eastern shore of Laguna de Bay. Drag to explore, and use the buttons to zoom.</p>
</div>
<a href="https://www.openstreetmap.org/#map=14/14.2967/121.4597" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#FFFFFF", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>Open in OpenStreetMap{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
</div>
<div className="reveal" data-rv="mapBox" style={{ opacity: v.rv.mapBox.o, transform: `translateY(${v.rv.mapBox.y}px)`, transitionDelay: "140ms", position: "relative", height: "560px", overflow: "hidden", background: "#0B4FB3", border: "1px solid rgba(255,255,255,0.16)" }}>
<div id="lumbanMap" role="region" aria-label="Interactive map of Lumban, Laguna" style={{ position: "absolute", inset: "0" }}></div>
<div aria-hidden="true" style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", background: "#0B4FB3", color: "#DCE6F5", fontSize: "15px", opacity: v.mapLoadOp, transition: "opacity 700ms ease" }}>Loading the map of Lumban…</div>
<div style={{ position: "absolute", inset: "0", display: v.mapFailDisplay, alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px" }}>The map could not load here.{" "}<a href="https://www.openstreetmap.org/#map=14/14.2967/121.4597" style={{ color: "#FFFFFF", fontWeight: "700" }}>Open Lumban on OpenStreetMap</a></div>
<div role="group" aria-label="Map controls" style={{ position: "absolute", top: "16px", right: "16px", display: "flex", background: "#FFFFFF", boxShadow: "0 6px 18px rgba(4,14,33,0.22)" }}>
<button type="button" onClick={v.mapZoomIn} aria-label="Zoom in" className="mapbtn" style={{ width: "48px", height: "48px", border: "0", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg></button>
<button type="button" onClick={v.mapZoomOut} aria-label="Zoom out" className="mapbtn" style={{ borderLeft: "1px solid #E3E9F2 !important", width: "48px", height: "48px", border: "0", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button>
<button type="button" onClick={v.mapReset} aria-label="Reset the map view" className="mapbtn" style={{ borderLeft: "1px solid #E3E9F2 !important", width: "48px", height: "48px", border: "0", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"></path><path d="M4 4v4h4"></path></svg></button>
</div>
</div>
<span style={{ fontSize: "12px", color: "#B9CCEA" }}>Map data © OpenStreetMap contributors · © OpenMapTiles · OpenFreeMap · Boundaries: PSA via philippines-json-maps (MIT)</span>
</div>
</section>

<section id="news" aria-labelledby="newsTitle">
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "32px" }}>
<div className="reveal" data-rv="newsHead" style={{ opacity: v.rv.newsHead.o, transform: `translateY(${v.rv.newsHead.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "660px" }}>
<h2 id="newsTitle" style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>News and updates</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A5A70" }}>Announcements from the Municipality of Lumban, each one linked to the official post. Read the original for the full article.</p>
</div>
<a href={v.newsSourceUrl} style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>Municipal website{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
</div>
{v.noNews ? (<><div className="reveal" data-rv="newsLead" style={{ opacity: v.rv.newsLead.o, transform: `translateY(${v.rv.newsLead.y}px)`, background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}><span style={{ fontSize: "20px", fontWeight: "700" }}>News is not collected yet</span><span style={{ fontSize: "15px", color: "#4A5A70", maxWidth: "520px" }}>Until it is, read announcements and advisories where the municipality posts them.</span><div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}><a href={v.newsSourceUrl} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>LGU Lumban on Facebook</a><a href="https://www.lumbanlaguna.com" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>lumbanlaguna.com</a></div></div></>) : null}
{v.showNews ? (<>
<div style={{ display: "flex", flexWrap: "wrap", gap: "24px 40px", alignItems: "flex-start" }}>
<a className="card reveal" href={v.lead.link} data-rv="newsLead" style={{ opacity: v.rv.newsLead.o, transform: `translateY(${v.rv.newsLead.y}px)`, transitionDelay: "0ms", flex: "3 1 520px", display: "flex", flexDirection: "column", border: "1px solid #E3E9F2", borderRadius: "12px", overflow: "hidden", textDecoration: "none", color: "#0F1B2D" }}>
<div aria-hidden="true" style={{ position: "relative", height: "150px", background: "linear-gradient(120deg, #0B3F8F 0%, #0B4FB3 100%)", display: "flex", alignItems: "flex-end", padding: "20px 24px", color: "#FFFFFF" }}>
<span style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#B9CCEA" }}>Latest update</span><span style={{ fontSize: "20px", fontWeight: "700" }}>{v.lead.source}</span></span>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "24px" }}>
<span style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", alignItems: "center" }}>{v.lead.hasCat ? (<span style={{ fontSize: "12px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px" }}>{v.lead.cat}</span>) : null}<span style={{ fontSize: "13px", color: "#4A5A70" }}>{v.lead.date}</span>{v.lead.hasDeadline ? (<span style={{ fontSize: "12px", fontWeight: "700", color: v.lead.archived ? "#4A5A70" : "#8A4B00", background: v.lead.archived ? "#EEF2F7" : "#FFF3E0", borderRadius: "6px", padding: "3px 8px" }}>{v.lead.deadline}</span>) : null}</span>
<span style={{ fontSize: "24px", fontWeight: "700", lineHeight: "1.3", letterSpacing: "-0.015em" }}>{v.lead.title}</span>
{v.lead.hasSummary ? (<span style={{ fontSize: "15px", lineHeight: "1.6", color: "#4A5A70" }}>{v.lead.summary}</span>) : null}
<span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", marginTop: "4px" }}>Read original{" "}<svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
</div>
</a>
<div className="reveal" data-rv="newsList" style={{ opacity: v.rv.newsList.o, transform: `translateY(${v.rv.newsList.y}px)`, transitionDelay: "160ms", flex: "2 1 360px", display: "flex", flexDirection: "column" }}>
{(v.news || []).map((n: any, i_n: number) => (<Fragment key={i_n}>
<a className="row" href={n.link} style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "18px 0", borderBottom: "1px dashed #C9D6EA", textDecoration: "none", color: "#0F1B2D" }}>
<span style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", alignItems: "center", fontSize: "12px" }}>{n.hasCat ? (<span style={{ fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#0B4FB3" }}>{n.cat}</span>) : null}<span style={{ color: "#4A5A70" }}>{n.date}</span>{n.hasDeadline ? (<span style={{ fontWeight: "700", color: n.archived ? "#4A5A70" : "#8A4B00", background: n.archived ? "#EEF2F7" : "#FFF3E0", borderRadius: "6px", padding: "2px 7px" }}>{n.deadline}</span>) : null}</span>
<span style={{ fontSize: "17px", fontWeight: "700", lineHeight: "1.4" }}>{n.title}</span>
{n.hasSummary ? (<span style={{ fontSize: "14px", lineHeight: "1.55", color: "#4A5A70" }}>{n.summary}</span>) : null}
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4A5A70" }}>{n.source}{" · Read original "}<svg className="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
</a>
</Fragment>))}
{v.hasNewsMore ? (<><button type="button" onClick={v.showMoreNews} style={{ alignSelf: "flex-start", marginTop: "16px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", font: "inherit", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}>{"Show "}{v.newsMore}{" more"}</button></>) : null}
</div>
</div>
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>{v.newsCoverage}{" Headlines are shown as posted, with a plain-language headline where one was written."}</p>
{v.showDigest ? (<>
<div className="reveal" data-rv="newsDigest" style={{ opacity: v.rv.newsDigest.o, transform: `translateY(${v.rv.newsDigest.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", gap: "20px 40px", alignItems: "center", justifyContent: "space-between", padding: "28px", borderRadius: "12px", background: "#EEF4FD" }}>
<div style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: "6px" }}>
<h3 style={{ margin: "0", fontSize: "22px", fontWeight: "700", color: "#0A2A5E" }}>Get the Lumban digest</h3>
<p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#4A5A70" }}>New ordinances, advisories and town news in one email every Friday. [CONFIRM SCHEDULE]</p>
</div>
<form style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "8px" }}>
<label htmlFor="digestEmail" style={{ fontSize: "13px", fontWeight: "700", color: "#0A2A5E" }}>Email address</label>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
<input id="digestEmail" type="email" autoComplete="email" placeholder="you@example.com" style={{ flex: "1 1 220px", minWidth: "0", minHeight: "48px", padding: "0 14px", border: "1px solid #C9D6EA", borderRadius: "8px", background: "#FFFFFF", font: "inherit", fontSize: "16px", color: "#0F1B2D" }} />
<button type="submit" style={{ minHeight: "48px", padding: "0 22px", border: "0", borderRadius: "8px", background: "#0B4FB3", color: "#FFFFFF", font: "inherit", fontWeight: "700", fontSize: "15px", cursor: "pointer" }}>Subscribe</button>
</div>
<span style={{ fontSize: "12px", color: "#4A5A70" }}>Used only for the digest. Unsubscribe anytime.</span>
</form>
</div>
</>) : null}
</>) : null}
</div>
</section>

<section style={{ background: "#F6F8FB" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "80px 24px", display: "flex", flexWrap: "wrap", gap: "48px" }}>
<div className="reveal" data-rv="govL" style={{ opacity: v.rv.govL.o, transform: `translateY(${v.rv.govL.y}px)`, transitionDelay: "0ms", flex: "1 1 320px", display: "flex", flexDirection: "column", gap: "14px" }}>
<span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#0B4FB3" }}>Local government</span>
{(v.officials || []).map((o: any, i_o: number) => (<Fragment key={i_o}><a className="card" href="/government#officials" style={{ display: "flex", alignItems: "center", gap: "16px", padding: "18px", background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "12px", textDecoration: "none", color: "#0F1B2D" }}><span style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#EEF4FD", color: "#0B3F8F", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{o.initials}</span><span style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{o.role}</span><span style={{ fontSize: "18px", fontWeight: "700" }}>{o.name}</span></span><span style={{ marginLeft: "auto", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", whiteSpace: "nowrap" }}>View all officials</span></a></Fragment>))}
<a href="/government" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "8px 0" }}>All officials, offices and barangays{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
</div>
<div className="reveal" data-rv="govR" style={{ opacity: v.rv.govR.o, transform: `translateY(${v.rv.govR.y}px)`, transitionDelay: "160ms", flex: "2 1 560px", display: "flex", flexDirection: "column", gap: "14px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
<span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#0B4FB3" }}>New from the Sangguniang Bayan</span>
<a href="/ordinances" style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Search ordinances and resolutions</a>
</div>
<div style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "12px", padding: "0 20px" }}>
{(v.ordinances || []).map((o: any, i_o: number) => (<Fragment key={i_o}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "18px 0", borderBottom: "1px solid #EEF2F7" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "center" }}>
<span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px" }}>{o.type}{" "}{o.no}</span>
<span style={{ fontSize: "12px", color: "#4A5A70" }}>{"Approved "}{o.date}</span>
{(o.tags || []).map((t: any, i_t: number) => (<Fragment key={i_t}><span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A5A70", border: "1px solid #DCE4EF", borderRadius: "999px", padding: "2px 8px" }}>{t}</span></Fragment>))}
</div>
<span style={{ fontSize: "16px", fontWeight: "600", lineHeight: "1.45" }}>{o.title}</span>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{o.people}</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px" }}>
<a href={o.detailsUrl} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none", padding: "4px 0" }}>View details</a>
{o.canRequest ? (<><a href={o.requestUrl} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none", padding: "4px 0" }}>Request a copy</a></>) : null}
</div>
</div>
</Fragment>))}
</div>
<span style={{ fontSize: "12px", color: "#4A5A70" }}>Source: lumbanlaguna.com. Copies are by request to the municipality; no document files are posted yet.</span>
</div>
</div>
</section>

  </>)
}
