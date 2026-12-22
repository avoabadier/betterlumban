import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import HomeGovernment from '../components/HomeGovernment'
import HomeHero from '../components/HomeHero'
import HomeMap from '../components/HomeMap'
import HomeNews from '../components/HomeNews'
import HomeNumbers from '../components/HomeNumbers'
import Layout from '../components/Layout'
import { charter, charterSections, serviceById } from '../lib/charter'
import { hotlines } from '../lib/data'
import { fmtDate, telHref } from '../lib/format'
import { ENGLISH, t, to } from '../lib/i18n'

/** Short labels for the hotline tiles; anything not listed shows its full name. */
const HOTLINE_LABELS: Record<string, string> = {
  'National Emergency 911': t('National emergency'),
  'Lumban Disaster Risk Reduction and Management Office': t('LDRRMO (disaster)'),
  'Lumban Municipal Police Station': t('Police (MPS)'),
  'Bureau of Fire Protection': t('Fire (BFP)'),
  'Lumban Super Health Center (Rural Health Unit)': t('Health center'),
  'First Laguna Electric Cooperative (FLECO)': t('FLECO (power)'),
}

const POPULAR: [string, number][] = [
  [t('Permit renewal'), 31], [t('Cedula'), 11], [t('Birth certificate copy'), 25], [t("Mayor's clearance"), 86],
]

const popular = POPULAR.filter(([, id]) => serviceById(id)).map(([label, id]) => ({ label, href: to(`/services/${id}`) }))

/** One entry per office in the hero strip, with its first listed number. Every number is on the Government page. */
const heroHotlines = hotlines.map((h) => ({
  name: HOTLINE_LABELS[h.office] ?? h.office,
  phones: h.phones.slice(0, 1).map((n) => ({ number: n, tel: telHref(n) })),
}))

/** The eight resident-facing sections with the most services, in Charter order. */
const sections = charterSections
  .filter((g) => g.audience === 'resident')
  .sort((a, b) => b.items.length - a.items.length || a.num - b.num)
  .slice(0, 8)
  .sort((a, b) => a.num - b.num)

export default function Home() {
  const navigate = useNavigate()
  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
    navigate(q ? `/services?q=${encodeURIComponent(q)}` : '/services')
  }

  return (
<Layout pageBg="#FFFFFF" footerTop="#EEF4FD">
<HomeHero popular={popular} hotlines={heroHotlines} checkedOn={fmtDate(hotlines[0]?.checked_on)} onSearch={onSearch} />

<section>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "36px" }}>
<div className="reveal" data-rv="svcHead" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<h2 style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>{t('Find a service')}</h2>
<p style={{ margin: "0", fontSize: "16px", color: "#4A5A70" }}>{t('Every service in the Lumban Citizen\'s Charter 2026, by Charter section, with the page to read.')}</p>
</div>
<span style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", alignItems: "center" }}><a href={charter.document_url} style={{ fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>{t('Open full Charter')}</a><a href={to('/services')} style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: "700", fontSize: "15px", textDecoration: "none", padding: "10px 0" }}>{t('All services')}{" "}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a></span>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
{sections.map((c, i) => (
<a key={c.id} className="card reveal" href={to(`/services#${c.id}`)} data-rv="svcCards" style={{ '--delay': `${80 + i * 70}ms`, display: "flex", flexDirection: "column", gap: "14px", padding: "24px", border: "1px solid #E3E9F2", borderRadius: "12px", textDecoration: "none", color: "#0F1B2D" }}>
<span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#EEF4FD", color: "#0B4FB3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800" }}>{c.num}</span><svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
<span style={{ fontSize: "18px", fontWeight: "700", lineHeight: "1.3" }} lang={ENGLISH}>{c.name}</span>
<span style={{ fontSize: "14px", color: "#4A5A70" }}>{t('{n} services · Charter pages {pages}', { n: c.items.length, pages: c.pages })}</span>
</a>
))}
</div>
</div>
</section>

<HomeNumbers />
<HomeMap />
<HomeNews />
<HomeGovernment />
</Layout>
  )
}
