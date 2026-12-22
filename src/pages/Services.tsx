import { Fragment, useMemo, useState, type ChangeEvent } from 'react'
import Fuse from 'fuse.js'
import { useLocation, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { charter, charterPage, charterSections, charterServices, guideFor } from '../lib/charter'
import { fmtDate, plural } from '../lib/format'
import { ENGLISH, t, to } from '../lib/i18n'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const haystack = new Map(charterServices.map((s) => [s, ' ' + norm([
  s.title, guideFor(s.index_number)?.title ?? '', t(guideFor(s.index_number)?.title ?? ''), s.office ?? '', s.search_words ?? '',
].join(' '))]))
const fuse = new Fuse(charterServices, {
  keys: [{ name: 'title', weight: 3 }, { name: 'search_words', weight: 3 }, { name: 'office', weight: 1 }],
  threshold: 0.25, ignoreLocation: true,
})

/** Services with a word starting with every word typed; fall back to fuzzy matching for typos. */
function search(q: string): Set<number> {
  const words = norm(q).split(' ').filter(Boolean)
  const exact = charterServices.filter((s) => words.every((w) => haystack.get(s)!.includes(' ' + w)))
  return new Set((exact.length ? exact : fuse.search(q).map((h) => h.item)).map((s) => s.index_number))
}

const officeOptions = [...new Set(charterServices.map((s) => s.office).filter(Boolean) as string[])].sort()

/** Every visit starts fresh, also when a link leads from this page to this page with another search. */
export default function Services() {
  const [params] = useSearchParams()
  const { key } = useLocation()
  return <Directory key={key} linked={params.get('q') ?? ''} />
}

function Directory({ linked }: { linked: string }) {
  const [q, setQ] = useState(linked)
  const [office, setOffice] = useState('')

  const v = useMemo(() => {
    const term = q.trim().slice(0, 100)
    const hits = term ? search(term) : null
    let total = 0
    const sections = charterSections.map((g) => {
      const items = g.items
        .filter((s) => (!office || s.office === office) && (!hits || hits.has(s.index_number)))
        .map((s) => ({
          hasGuide: !!guideFor(s.index_number),
          title: s.title,
          page: s.listed_pdf_page,
          pageUrl: charterPage(s.listed_pdf_page),
          href: to(`/services/${s.index_number}`),
          meta: (s.office ? s.office + ' · ' : '') + t('Page {n}', { n: s.listed_pdf_page }),
        }))
      total += items.length
      const note = g.audience === 'internal' ? ' · ' + t('Listed under Internal Office') : g.audience === 'feedback' ? ' · ' + t('Feedback') : ''
      return { id: g.id, num: g.num, name: t(g.name), nameLang: g.audience === 'feedback' ? undefined : ENGLISH, note, items }
    }).filter((g) => g.items.length > 0)
    return {
      officeOptions,
      filtered: !!(term || office),
      empty: total === 0,
      resultText: plural(total, 'service'),
      sections,
      sectionsNav: sections.map((g) => ({ id: g.id, num: g.num, name: g.name, nameLang: g.nameLang, count: g.items.length })),
      charter: { title: charter.title, contact: charter.contact_as_listed.replace('(049) 0916-', '0916-'), pdf: charter.document_url, indexUrl: charterServices[0].index_source_url },
      checkedOn: fmtDate(charter.checked_on),
    }
  }, [q, office])

  const ui = {
    ...v, q, office,
    setQ: (e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value),
    setOffice: (e: ChangeEvent<HTMLSelectElement>) => setOffice(e.target.value),
    clear: () => { setQ(''); setOffice('') },
  }

  return (
    <Layout pageBg="#F6F8FB">
      <Body v={ui} />
    </Layout>
  )
}

// Markup ported from design/pages/services.dc.html
function Body({ v }: { v: any }) {
  return (<>
<section style={{ position: "relative", overflow: "hidden", background: "#0B3F8F", color: "#FFFFFF" }}>
<img src="/photos/burda.webp" alt="" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
<div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(8,40,96,0.94) 0%, rgba(8,40,96,0.82) 45%, rgba(8,40,96,0.5) 100%)" }}></div>
<a href={to('/site-info#photos')} style={{ position: "absolute", zIndex: "1", right: "24px", bottom: "12px", fontSize: "11px", color: "#FFFFFF" }}>{t('Photo: Valenzuela400, CC BY-SA 4.0, tinted')}</a>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 48px", display: "flex", flexDirection: "column", gap: "16px" }}>
<nav className="reveal" aria-label={t('Breadcrumb')} data-rv="h0" style={{ fontSize: "14px", color: "#DCE6F5" }}><a href={to('/')} style={{ color: "#FFFFFF" }}>{t('Home')}</a> <span aria-hidden="true">/</span>{" "}{t('Services')}</nav>
<h1 className="reveal" data-rv="h1" style={{ margin: "0", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em" }}>{t('Services')}</h1>
<p className="reveal" data-rv="h2" style={{ margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#DCE6F5", maxWidth: "680px" }}>{t('Every service in the Lumban Citizen\'s Charter, with the office in charge and the page to read. Ten common ones have a step-by-step guide here. For the rest, the Charter lists the fees, requirements and processing times.')}</p>
<div className="reveal" role="search" data-rv="h3" style={{ display: "flex", flexWrap: "wrap", gap: "8px", background: "#FFFFFF", padding: "8px", borderRadius: "14px", maxWidth: "780px" }}>
<label htmlFor="servicesSearch" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t('Search services')}</label>
<div style={{ flex: "999 1 280px", display: "flex", alignItems: "center", gap: "10px", padding: "0 12px", color: "#4A5A70" }}>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
<input id="servicesSearch" type="search" value={v.q} onChange={v.setQ} placeholder={t('Search services')} style={{ flex: "1", minWidth: "0", border: "0", outline: "none", font: "inherit", fontSize: "16px", color: "#0F1B2D", padding: "12px 0", background: "transparent" }} />
</div>
<label htmlFor="officeFilter" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t('Filter by office')}</label>
<select id="officeFilter" value={v.office} onChange={v.setOffice} style={{ flex: "1 1 260px", minWidth: "0", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}>
<option value="">{t('All offices')}</option>
{(v.officeOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}
</select>
</div>
</div>
</section>

<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 72px", display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
<aside style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div className="reveal" data-rv="b0" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
<span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>{t('Source document')}</span>
<span style={{ fontSize: "17px", fontWeight: "700", lineHeight: "1.35" }}>{v.charter.title}</span>
<span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A5A70" }}>{v.charter.contact}</span>
<a href={v.charter.pdf} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", marginTop: "6px" }}>{t('Open full Charter')}</a>
</div>
<nav className="reveal" aria-label={t('Charter sections')} data-rv="b1" style={{ '--delay': "120ms", display: "flex", flexDirection: "column", gap: "6px" }}>
<span style={{ fontSize: "13px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.06em", padding: "0 12px 8px" }}>{t('Charter sections')}</span>
{(v.sectionsNav || []).map((g: any, i_g: number) => (<Fragment key={i_g}>
<a className="card" href={`#${g.id}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "12px", borderRadius: "10px", textDecoration: "none", color: "#0F1B2D", fontWeight: "600", fontSize: "15px", background: "#FFFFFF", border: "1px solid #E3E9F2", minHeight: "44px", boxSizing: "border-box" }}><span>{g.num}{". "}<span lang={g.nameLang}>{g.name}</span></span><span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "999px", padding: "2px 10px" }}>{g.count}</span></a>
</Fragment>))}
</nav>
</aside>
<div className="reveal" data-rv="b2" style={{ '--delay': "120ms", flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px 16px", minHeight: "40px" }}>
<span aria-live="polite" style={{ fontSize: "15px", color: "#4A5A70" }}>{v.resultText}</span>
{v.filtered ? (<><button type="button" onClick={v.clear} style={{ font: "inherit", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", background: "transparent", border: "0", cursor: "pointer", minHeight: "40px", padding: "0 4px" }}>{t('Clear filters')}</button></>) : null}
</div>
{v.empty ? (<>
<div style={{ background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}>
<span style={{ fontSize: "20px", fontWeight: "700" }}>{t('No matching records')}</span>
<span style={{ fontSize: "15px", color: "#4A5A70", maxWidth: "420px" }}>{t('Try a shorter word, or look through the full Charter.')}</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}><button type="button" onClick={v.clear} style={{ font: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer" }}>{t('Clear filters')}</button><a href={v.charter.pdf} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "44px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>{t('Open full Charter')}</a></div>
</div>
</>) : null}
{(v.sections || []).map((g: any, i_g: number) => (<Fragment key={i_g}>
<section id={g.id} style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "4px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3" }}>{t('Charter section {n}', { n: g.num })}{g.note}</span>
<h2 style={{ margin: "0", fontSize: "22px", fontWeight: "700" }} lang={g.nameLang}>{g.name}</h2>
</div>
{(g.items || []).map((s: any, i_s: number) => (<Fragment key={i_s}>
<div className="row" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px 20px", padding: "16px 4px", borderBottom: "1px solid #EEF2F7" }}>
<span style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "4px" }}>
<a href={s.href} style={{ fontSize: "16px", fontWeight: "600", color: "#0F1B2D", textDecoration: "none" }} lang={ENGLISH}>{s.title}</a>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{s.meta}{s.hasGuide ? (<span style={{ marginLeft: "8px", fontSize: "12px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "2px 7px" }}>{t('Step-by-step guide')}</span>) : null}</span>
</span>
<span style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{s.hasGuide ? (<a href={s.href} aria-label={t('View guide for {service}', { service: s.title })} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>{t('View guide')}</a>) : null}<a href={s.pageUrl} aria-label={t('Open Charter page {n} for {service}', { n: s.page, service: s.title })} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>{t('Open Charter page')}{" "}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path></svg></a></span>
</div>
</Fragment>))}
</section>
</Fragment>))}
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>{t("Titles, offices, sections and pages as listed in the Charter's service index. BetterLumban last checked the source on {date}.", { date: v.checkedOn })}{" "}<a href={v.charter.indexUrl} style={{ textDecoration: "underline" }}>{t('View source')}</a></p>
</div>
</div>

  </>)
}
