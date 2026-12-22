import { useEffect, useRef, useState } from 'react'
import type * as GeoJSON from 'geojson'
import type maplibregl from 'maplibre-gl'
import { t, to } from '../lib/i18n'

/**
 * Starting view, as Avo framed it: town proper in the middle, Laguna de Bay upper left,
 * Kalayaan upper right, Lake Caliraya on the right, Santa Cruz and Pagsanjan along the bottom.
 * Stored as an area rather than a zoom level so the same area shows at any map size.
 */
const START_VIEW: [[number, number], [number, number]] = [[121.3867, 14.2679], [121.5466, 14.3424]]
/** The box the map may not leave. */
const MAP_LIMIT: [[number, number], [number, number]] = [[121.36, 14.225], [121.672, 14.382]]
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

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
let mapAssets: Promise<[MapLib, StyleJson, GeoJSON.FeatureCollection, unknown]> | null = null
function loadMapAssets() {
  mapAssets ??= Promise.all([
    import('maplibre-gl').then((m) => m.default),
    fetch(MAP_STYLE_URL).then((r) => { if (!r.ok) throw new Error('style ' + r.status); return r.json() as Promise<StyleJson> }).then(blueStyle),
    import('../../data/lumban-boundary.json').then((m) => m.default as unknown as GeoJSON.FeatureCollection),
    import('maplibre-gl/dist/maplibre-gl.css'),
  ])
  mapAssets.catch(() => { mapAssets = null })
  return mapAssets
}

/** Safari has no requestIdleCallback. */
const whenIdle = (cb: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(cb, { timeout: 1200 }); else setTimeout(cb, 200) }

/** Map of Lumban. MapLibre is large, so it is fetched only when the map is about to scroll into view. */
export default function HomeMap() {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    let timer = 0
    const fail = () => { if (!cancelled) setStatus((s) => (s === 'ready' ? s : 'failed')) }
    const create = ([ml, style, boundary]: Awaited<ReturnType<typeof loadMapAssets>>) => {
      if (cancelled || !box.current) return
      const m = new ml.Map({
        container: box.current, style: style as unknown as maplibregl.StyleSpecification,
        bounds: START_VIEW, fitBoundsOptions: { padding: 0, duration: 0 }, maxBounds: MAP_LIMIT, maxZoom: 17,
        scrollZoom: false, dragRotate: false, pitchWithRotate: false, attributionControl: { compact: true },
        fadeDuration: 0,
      })
      map.current = m
      m.touchZoomRotate.disableRotation()
      // Never zoom out much past the starting view.
      m.once('idle', () => m.setMinZoom(Math.max(9, m.getZoom() - 1)))
      m.on('load', () => { addLumbanOutline(m, boundary); clearTimeout(timer); setStatus('ready') })
      m.on('error', () => { if (!m.loaded()) fail() })
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return
      io.disconnect()
      timer = window.setTimeout(fail, 15000)
      // Setting up the map is heavy, so it waits for a quiet moment instead of cutting into a scroll.
      loadMapAssets().then((assets) => whenIdle(() => { try { create(assets) } catch { fail() } })).catch(fail)
    }, { rootMargin: '1200px 0px' })
    if (box.current) io.observe(box.current)
    return () => {
      cancelled = true
      io.disconnect(); clearTimeout(timer)
      map.current?.remove(); map.current = null
    }
  }, [])

  return (
<section id="map" aria-labelledby="mapTitle" style={{ background: "#0A2A5E", color: "#FFFFFF" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "28px" }}>
<div className="reveal" data-rv="mapHead" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "660px" }}>
<h2 id="mapTitle" style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>{t('Map of Lumban')}</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#B9CCEA" }}>{t('Sixteen barangays, from the shore of Laguna de Bay up to Lake Caliraya. Drag to explore, and use the buttons to zoom.')}</p>
</div>
<a href="https://www.openstreetmap.org/#map=14/14.2967/121.4597" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#FFFFFF", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>{t('Open in OpenStreetMap')}{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
</div>
<div className="reveal" data-rv="mapBox" style={{ '--delay': "140ms", position: "relative", height: "560px", overflow: "hidden", background: "#0B4FB3", border: "1px solid rgba(255,255,255,0.16)" }}>
<div ref={box} id="lumbanMap" role="region" aria-label={t('Interactive map of Lumban, Laguna')} style={{ position: "absolute", inset: "0" }}></div>
<div aria-hidden="true" style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", background: "#0B4FB3", color: "#DCE6F5", fontSize: "15px", opacity: status === 'loading' ? 1 : 0, transition: "opacity 700ms ease" }}>{t('Loading the map of Lumban…')}</div>
<div style={{ position: "absolute", inset: "0", display: status === 'failed' ? 'flex' : 'none', alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px" }}><span>{t('The map could not load here.')}{" "}<a href="https://www.openstreetmap.org/#map=14/14.2967/121.4597" style={{ color: "#FFFFFF", fontWeight: "700" }}>{t('Open Lumban on OpenStreetMap')}</a></span></div>
<div role="group" aria-label={t('Map controls')} style={{ position: "absolute", top: "16px", right: "16px", display: "flex", background: "#FFFFFF", boxShadow: "0 6px 18px rgba(4,14,33,0.22)" }}>
<button type="button" onClick={() => map.current?.zoomIn()} aria-label={t('Zoom in')} className="mapbtn" style={{ width: "48px", height: "48px", border: "0", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg></button>
<button type="button" onClick={() => map.current?.zoomOut()} aria-label={t('Zoom out')} className="mapbtn" style={{ width: "48px", height: "48px", border: "0", borderLeft: "1px solid #E3E9F2", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button>
<button type="button" onClick={() => map.current?.fitBounds(START_VIEW, { padding: 0, bearing: 0, duration: 900 })} aria-label={t('Reset the map view')} className="mapbtn" style={{ width: "48px", height: "48px", border: "0", borderLeft: "1px solid #E3E9F2", background: "#FFFFFF", color: "#0B4FB3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"></path><path d="M4 4v4h4"></path></svg></button>
</div>
</div>
<span style={{ fontSize: "12px", color: "#B9CCEA" }}>{t('Map data © OpenStreetMap contributors · © OpenMapTiles · OpenFreeMap · Boundaries: PSA via philippines-json-maps (MIT)')} · <a href={to('/site-info#licenses')} style={{ color: "#FFFFFF", textDecoration: "underline" }}>{t('Licenses')}</a></span>
</div>
</section>
  )
}
