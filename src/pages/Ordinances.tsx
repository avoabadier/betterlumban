import { Fragment, useMemo, useState, type ChangeEvent } from 'react'
import Fuse from 'fuse.js'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { useReveal } from '../lib/motion'
import { legislation, SNAPSHOT_CHECKED_ON, type Legislation } from '../lib/data'
import { fmtDate, nameCase, NOT_LISTED, plural, typeLabel, yearOf } from '../lib/format'

const PAGE = 25
const typeName = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const records = [...legislation].sort((a, b) =>
  (b.approved_on ?? '').localeCompare(a.approved_on ?? '') || b.municipal_record_id - a.municipal_record_id)
const haystack = new Map(records.map((r) => [r, norm(r.number + ' ' + r.title)]))
const fuse = new Fuse(records, { keys: ['number', 'title'], threshold: 0.3, ignoreLocation: true, minMatchCharLength: 2 })

/** Every word must appear in the number or title; fall back to fuzzy matching for typos. */
function search(q: string): Set<Legislation> | null {
  const words = norm(q).split(' ').filter(Boolean)
  if (!words.length) return null
  const exact = records.filter((r) => words.every((w) => haystack.get(r)!.includes(w)))
  if (exact.length) return new Set(exact)
  return new Set(fuse.search(q).map((h) => h.item))
}

const typeOptions = [...new Set(records.map((r) => typeName(r.type)))].sort()
const yearOptions = [...new Set(records.map((r) => yearOf(r.approved_on)).filter(Boolean))].sort().reverse()
const dates = records.map((r) => r.approved_on).filter(Boolean).sort() as string[]
const coverage = dates.length ? `approved ${fmtDate(dates[0])} to ${fmtDate(dates[dates.length - 1])}` : NOT_LISTED

const people = (xs: string[]) => xs.map(nameCase).join(', ')

export default function Ordinances() {
  const rv = useReveal()
  const [params] = useSearchParams()
  const [q, setQ] = useState(() => params.get('q') ?? '')
  const [type, setType] = useState('')
  const [year, setYear] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [open, setOpen] = useState<Record<number, boolean>>({})

  const matches = useMemo(() => {
    const hits = search(q)
    return records.filter((r) =>
      (!type || typeName(r.type) === type) && (!year || yearOf(r.approved_on) === year) && (!hits || hits.has(r)))
  }, [q, type, year])

  const field = (label: string, val: string | null | undefined) =>
    ({ label, value: val ? val : NOT_LISTED, color: val ? '#0F1B2D' : '#4A5A70' })

  const rows = matches.slice(0, limit).map((r) => {
    const id = r.municipal_record_id
    const isOpen = !!open[id]
    const authors = people(r.authors), coauthors = people(r.coauthors)
    const tags = r.tags_as_listed ? [r.tags_as_listed] : []
    return {
      type: typeLabel(r.type, r.number), no: r.number, title: r.title,
      date: fmtDate(r.approved_on), hasDate: !!r.approved_on, noDate: !r.approved_on,
      tags,
      people: authors ? 'Author: ' + authors + (coauthors ? ' · Co-authors: ' + coauthors : '') : '',
      hasPeople: !!authors,
      hasDoc: !!r.document_url, docUrl: r.document_url,
      canRequest: !!r.request_copy_url, requestUrl: r.request_copy_url,
      sourceUrl: r.source_url, checkedOn: fmtDate(r.checked_on),
      isOpen, expanded: isOpen, toggleLabel: isOpen ? 'Hide details' : 'View details',
      toggle: () => setOpen((o) => ({ ...o, [id]: !o[id] })),
      fields: [
        field('Type and number', typeName(r.type) + ' ' + r.number),
        field('Approval date', r.approved_on && fmtDate(r.approved_on)),
        field('Authors', authors),
        field('Co-authors', coauthors),
        field('Tags', tags.join(', ')),
        field('Document', r.document_url ? 'File posted' : 'By request'),
        field('Municipal record ID', String(id)),
      ],
    }
  })

  const reset = () => setLimit(PAGE)
  const remaining = matches.length - rows.length
  const v = {
    rv, q, type, year, typeOptions, yearOptions, rows, coverage,
    setQ: (e: ChangeEvent<HTMLInputElement>) => { setQ(e.target.value); reset() },
    setType: (e: ChangeEvent<HTMLSelectElement>) => { setType(e.target.value); reset() },
    setYear: (e: ChangeEvent<HTMLSelectElement>) => { setYear(e.target.value); reset() },
    clear: () => { setQ(''); setType(''); setYear(''); reset() },
    filtered: !!(q.trim() || type || year),
    empty: matches.length === 0,
    resultText: plural(matches.length, 'record') + (remaining > 0 ? `, showing ${rows.length}` : ''),
    hasMore: remaining > 0,
    moreLabel: `Show ${Math.min(PAGE, remaining)} more`,
    showMore: () => setLimit((n) => n + PAGE),
    contactPage: records.find((r) => r.request_copy_url)?.request_copy_url ?? 'https://www.lumbanlaguna.com/contact',
    ordinanceSource: records.find((r) => r.type === 'ordinance')?.source_url,
    resolutionSource: records.find((r) => r.type === 'resolution')?.source_url,
    checkedOn: fmtDate(SNAPSHOT_CHECKED_ON),
  }

  return (
    <Layout pageBg="#F6F8FB">
      <Body v={v} />
    </Layout>
  )
}

// Markup ported from design/pages/ordinances.dc.html
function Body({ v }: { v: any }) {
  return (<>
<section style={{ position: "relative", overflow: "hidden", background: "#0B3F8F", color: "#FFFFFF" }}>
<img src="/photos/pagsanjan-river.jpg" alt="" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", display: "block" }} />
<div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(8,40,96,0.94) 0%, rgba(8,40,96,0.82) 45%, rgba(8,40,96,0.5) 100%)" }}></div>
<span style={{ position: "absolute", right: "24px", bottom: "12px", fontSize: "11px", color: "rgba(255,255,255,0.8)" }}>Photo: Ralff Nestor Nacor, CC BY-SA 4.0, via Wikimedia Commons</span>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 48px", display: "flex", flexDirection: "column", gap: "16px" }}>
<nav className="reveal" aria-label="Breadcrumb" data-rv="h0" style={{ opacity: v.rv.h0.o, transform: `translateY(${v.rv.h0.y}px)`, transitionDelay: "0ms", fontSize: "14px", color: "#DCE6F5" }}><a href="/" style={{ color: "#FFFFFF" }}>Home</a> <span aria-hidden="true">/</span>{" "}Ordinances and resolutions</nav>
<h1 className="reveal" data-rv="h1" style={{ opacity: v.rv.h1.o, transform: `translateY(${v.rv.h1.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em" }}>Ordinances and resolutions</h1>
<p className="reveal" data-rv="h2" style={{ opacity: v.rv.h2.o, transform: `translateY(${v.rv.h2.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#DCE6F5", maxWidth: "700px" }}>Measures passed by the Sangguniang Bayan of Lumban, as the municipality lists them. Copies are available on request.</p>
<div className="reveal" role="search" data-rv="h3" style={{ opacity: v.rv.h3.o, transform: `translateY(${v.rv.h3.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", gap: "8px", background: "#FFFFFF", padding: "8px", borderRadius: "14px", maxWidth: "900px" }}>
<label htmlFor="legSearch" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search by number or title</label>
<div style={{ flex: "1 1 260px", display: "flex", alignItems: "center", gap: "10px", padding: "0 12px", color: "#4A5A70" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><input id="legSearch" type="search" value={v.q} onChange={v.setQ} placeholder="Search by number or title" style={{ flex: "1", minWidth: "0", border: "0", outline: "none", font: "inherit", fontSize: "16px", color: "#0F1B2D", padding: "12px 0", background: "transparent" }} /></div>
<label htmlFor="legType" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by type</label>
<select id="legType" value={v.type} onChange={v.setType} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All types</option>{(v.typeOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
<label htmlFor="legYear" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by year</label>
<select id="legYear" value={v.year} onChange={v.setYear} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All years</option>{(v.yearOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
</div>
</div>
</section>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 72px", display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
<div className="reveal" data-rv="b0" style={{ opacity: v.rv.b0.o, transform: `translateY(${v.rv.b0.y}px)`, transitionDelay: "0ms", flex: "999 1 600px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px 16px", minHeight: "40px" }}><span aria-live="polite" style={{ fontSize: "15px", color: "#4A5A70" }}>{v.resultText}</span>{v.filtered ? (<><button type="button" onClick={v.clear} style={{ font: "inherit", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", background: "transparent", border: "0", cursor: "pointer", minHeight: "40px", padding: "0 4px" }}>Clear filters</button></>) : null}</div>
{v.empty ? (<><div style={{ background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}><span style={{ fontSize: "20px", fontWeight: "700" }}>No matching records</span><span style={{ fontSize: "15px", color: "#4A5A70" }}>Try a different word, year or filter.</span><button type="button" onClick={v.clear} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer", fontFamily: "inherit" }}>Clear filters</button></div></>) : null}
{(v.rows || []).map((r: any, i_r: number) => (<Fragment key={i_r}>
<article className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "center" }}>
<span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px" }}>{r.type}{" "}{r.no}</span>
{r.hasDate ? (<><span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Approved "}{r.date}</span></>) : null}
{r.noDate ? (<><span style={{ fontSize: "13px", color: "#4A5A70" }}>Approval date not listed</span></>) : null}
{(r.tags || []).map((t: any, i_t: number) => (<Fragment key={i_t}><span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A5A70", border: "1px solid #DCE4EF", borderRadius: "999px", padding: "2px 8px" }}>{t}</span></Fragment>))}
</div>
<h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700", lineHeight: "1.4" }}>{r.title}</h2>
{r.hasPeople ? (<><span style={{ fontSize: "14px", color: "#4A5A70" }}>{r.people}</span></>) : null}
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
<button type="button" onClick={r.toggle} aria-expanded={r.expanded} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>{r.toggleLabel}</button>
{r.hasDoc ? (<><a href={r.docUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>Open document{" "}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path></svg></a></>) : null}
{r.canRequest ? (<><a href={r.requestUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>Request a copy</a></>) : null}
</div>
{r.isOpen ? (<><dl style={{ margin: "4px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px 20px", padding: "16px", borderRadius: "12px", background: "#F6F8FB" }}>{(r.fields || []).map((f: any, i_f: number) => (<Fragment key={i_f}><div style={{ display: "flex", flexDirection: "column", gap: "3px" }}><dt style={{ fontSize: "12px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</dt><dd style={{ margin: "0", fontSize: "15px", lineHeight: "1.45", color: f.color }}>{f.value}</dd></div></Fragment>))}<div style={{ display: "flex", flexDirection: "column", gap: "3px" }}><dt style={{ fontSize: "12px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.05em" }}>Source</dt><dd style={{ margin: "0", fontSize: "15px", lineHeight: "1.45" }}><a href={r.sourceUrl} style={{ fontWeight: "700", textDecoration: "none" }}>View source</a>{" · checked "}{r.checkedOn}</dd></div></dl></>) : null}
</article>
</Fragment>))}
{v.hasMore ? (<><button type="button" onClick={v.showMore} style={{ alignSelf: "center", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "15px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" }}>{v.moreLabel}</button></>) : null}
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>{"Titles, numbers, dates, authors and tags as the municipality lists them. Coverage: "}{v.coverage}.</p>
</div>
<aside style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "16px" }}>
<div className="reveal" data-rv="b1" style={{ opacity: v.rv.b1.o, transform: `translateY(${v.rv.b1.y}px)`, transitionDelay: "0ms", background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>How to get a copy</span>
<p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#2A3A50" }}>The municipality has not posted the files yet. Use{" "}<strong>Request a copy</strong>{" "}to reach its general contact page. When a direct file exists,{" "}<strong>Open document</strong>{" "}appears instead.</p>
<a href={v.contactPage} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer", fontFamily: "inherit" }}>Contact the municipality</a>
</div>
<div className="reveal" data-rv="b2" style={{ opacity: v.rv.b2.o, transform: `translateY(${v.rv.b2.y}px)`, transitionDelay: "120ms", background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ fontSize: "16px", fontWeight: "700" }}>Source</span>
<span style={{ fontSize: "14px", lineHeight: "1.6", color: "#4A5A70" }}>{"Sangguniang Bayan listings on lumbanlaguna.com, "}{v.coverage}{". BetterLumban last checked the source on "}{v.checkedOn}.</span>
<span style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}><a href={v.ordinanceSource} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Ordinances</a><a href={v.resolutionSource} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Resolutions</a></span>
</div>
<div className="reveal" data-rv="b3" style={{ opacity: v.rv.b3.o, transform: `translateY(${v.rv.b3.y}px)`, transitionDelay: "240ms", background: "#EEF4FD", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px", borderColor: "#EEF4FD" }}>
<span style={{ fontSize: "16px", fontWeight: "700" }}>Who wrote these?</span>
<span style={{ fontSize: "14px", lineHeight: "1.6", color: "#4A5A70" }}>See the councilors and their committees.</span>
<a href="/government#officials" style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Sangguniang Bayan members</a>
</div>
</aside>
</div>

  </>)
}
