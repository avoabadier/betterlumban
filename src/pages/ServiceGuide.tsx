import { Fragment } from 'react'
import { useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import NotFound from './NotFound'
import { useReveal } from '../lib/motion'
import { charter, charterPage, guideFor, sectionOf, serviceById, townHall, type ServiceGuide as Guide } from '../lib/data'
import { fmtDate, fmtPhp, NOT_LISTED } from '../lib/format'

const REPORT_URL = 'https://github.com/avoabadier/betterlumban/issues/new'

/** Short fee wording for the fact tile; the full label from the guide is shown below it. */
function feeShort(f: Guide['fees']): string {
  switch (f.kind) {
    case 'fixed': return f.amount_php ? fmtPhp(f.amount_php) : NOT_LISTED
    case 'free': return 'No fee listed'
    case 'assessed': return 'Assessed by the office'
    case 'listed_components': return 'Depends on what applies'
    case 'not_fully_listed': return 'Not fully listed'
    default: return f.label || NOT_LISTED
  }
}

const pagesLabel = (p: number[]) =>
  p.length === 0 ? NOT_LISTED : p.length === 1 ? `Page ${p[0]}` : `Pages ${p[0]}–${p[p.length - 1]}`

export default function ServiceGuide() {
  const { id } = useParams()
  const rv = useReveal()
  const s = serviceById(Number(id))
  if (!s) return <NotFound what="service" back="/services" backLabel="All services" />
  const g = sectionOf(s)
  const guide = guideFor(s.index_number)
  const svc = {
    title: guide?.title ?? s.title, office: guide?.office ?? s.office, section: g.name, sectionId: g.id, sectionNum: g.num,
    page: s.listed_pdf_page, pageUrl: charterPage(s.listed_pdf_page), listedAs: s.title,
  }
  // No office-by-office contact list was collected, so the general town hall line is shown.
  const contact = {
    label: 'Contact the municipality',
    name: townHall.office,
    address: townHall.address ?? NOT_LISTED,
    hours: townHall.hours ?? NOT_LISTED,
    phones: townHall.phones.map((n) => ({ number: n, tel: n.replace(/[^\d+]/g, '') })),
    email: townHall.email ?? '',
    page: townHall.social_url ?? '',
    hasEmail: !!townHall.email,
    hasPage: !!townHall.social_url,
    emailText: townHall.email || NOT_LISTED,
    emailColor: townHall.email ? '#0F1B2D' : '#4A5A70',
  }
  const related = g.items.filter((r) => r !== s).map((r) => ({
    title: r.title, href: `/services/${r.index_number}`, pageUrl: charterPage(r.listed_pdf_page),
    meta: (r.office ? r.office + ' · ' : '') + 'Page ' + r.listed_pdf_page, hasGuide: !!guideFor(r.index_number),
  }))
  const minutes = guide?.processing_time.minutes_as_listed
  const time = minutes != null ? `${minutes} minutes` : NOT_LISTED
  const dark = (x: string) => (x === NOT_LISTED ? '#4A5A70' : '#0F1B2D')
  const v = {
    rv, svc, contact, related, hasRelated: related.length > 0,
    hasGuide: !!guide, noGuide: !guide,
    charterPdf: charter.document_url,
    charterTitle: charter.title,
    checkedOn: fmtDate(guide?.checked_on ?? s.checked_on),
    reportUrl: REPORT_URL,
    eyebrow: guide ? 'Service guide · ' + guide.category : 'Charter service',
    facts: guide
      ? [
          { label: 'Responsible office', value: guide.office || NOT_LISTED, color: dark(guide.office || NOT_LISTED) },
          { label: 'Fee', value: feeShort(guide.fees), color: '#0F1B2D' },
          { label: 'Processing time (as listed)', value: time, color: dark(time) },
          { label: 'Charter', value: pagesLabel(guide.source_pages), color: '#0F1B2D' },
        ]
      : [
          { label: 'Responsible office', value: s.office || NOT_LISTED, color: s.office ? '#0F1B2D' : '#4A5A70' },
          { label: 'Charter section', value: g.num + '. ' + g.name, color: '#0F1B2D' },
          { label: 'Charter page', value: 'Page ' + s.listed_pdf_page, color: '#0F1B2D' },
          { label: 'Edition', value: charter.title, color: '#0F1B2D' },
        ],
    guide: guide && {
      eligibility: guide.eligibility || NOT_LISTED,
      requirements: guide.requirements.map((r) => ({
        item: r.item,
        meta: [r.where_to_get && 'Get it from: ' + r.where_to_get, r.when && 'When: ' + r.when].filter(Boolean).join(' · '),
      })),
      steps: guide.steps.map((t, i) => ({ n: i + 1, text: t })),
      feeLabel: guide.fees.label || NOT_LISTED,
      feeParts: (guide.fees.components ?? []).map((c) => ({ label: c.label, amount: fmtPhp(c.amount_php) })),
      hasFeeParts: (guide.fees.components ?? []).length > 0,
      time: minutes != null ? `${minutes} minutes, as listed in the Charter.` : NOT_LISTED,
      timeNote: guide.processing_time.note ?? '',
      hasTimeNote: !!guide.processing_time.note,
      edition: guide.source_edition,
      pages: pagesLabel(guide.source_pages).toLowerCase(),
      sourceUrl: guide.source_url,
    },
  }
  return (
    <Layout pageBg="#FFFFFF">
      <Body v={v} />
    </Layout>
  )
}

// Markup ported from design/pages/service-guide.dc.html
function Body({ v }: { v: any }) {
  return (<>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px 72px", display: "flex", flexDirection: "column", gap: "28px" }}>
<nav className="reveal" aria-label="Breadcrumb" data-rv="h0" style={{ opacity: v.rv.h0.o, transform: `translateY(${v.rv.h0.y}px)`, transitionDelay: "0ms", fontSize: "14px", color: "#4A5A70" }}><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/services">Services</a> <span aria-hidden="true">/</span> <a href={`/services#${v.svc.sectionId}`}>{v.svc.section}</a> <span aria-hidden="true">/</span>{" "}{v.svc.title}</nav>
<div className="reveal" data-rv="h1" style={{ opacity: v.rv.h1.o, transform: `translateY(${v.rv.h1.y}px)`, transitionDelay: "0ms", display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
<span style={{ alignSelf: "flex-start", fontSize: "13px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>{v.eyebrow}</span>
<h1 style={{ margin: "0", fontSize: "44px", lineHeight: "1.1", fontWeight: "700", letterSpacing: "-0.02em" }}>{v.svc.title}</h1>
{v.hasGuide ? (<><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A5A70" }}>{"Listed in the Citizen's Charter as "}<span style={{ color: "#0F1B2D", fontWeight: "600" }}>{v.svc.listedAs}</span>{"."}</p></>) : null}
</div>
<div className="reveal" data-rv="h2" style={{ opacity: v.rv.h2.o, transform: `translateY(${v.rv.h2.y}px)`, transitionDelay: "0ms", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
{(v.facts || []).map((f: any, i_f: number) => (<Fragment key={i_f}>
<div style={{ padding: "18px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "6px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{f.label}</span><span style={{ fontSize: "16px", fontWeight: "700", color: f.color }}>{f.value}</span></div>
</Fragment>))}
</div>
<div style={{ display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
<div className="reveal" data-rv="b0" style={{ opacity: v.rv.b0.o, transform: `translateY(${v.rv.b0.y}px)`, transitionDelay: "0ms", flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "36px" }}>
{v.hasGuide ? (<>
<section aria-labelledby="gWho" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<h2 id="gWho" style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>Who can apply</h2>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#26364D", maxWidth: "680px" }}>{v.guide.eligibility}</p>
</section>
<section aria-labelledby="gReq" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 id="gReq" style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>What to bring</h2>
<ul style={{ listStyle: "none", margin: "0", padding: "0 20px", border: "1px solid #E3E9F2", borderRadius: "14px" }}>
{(v.guide.requirements || []).map((r: any, i_r: number) => (<Fragment key={i_r}>
<li style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "14px 0", borderBottom: "1px solid #EEF2F7" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M8.5 12.5l2.5 2.5 4.5-5"></path></svg><span style={{ display: "flex", flexDirection: "column", gap: "3px" }}><span style={{ fontSize: "16px", fontWeight: "600", color: "#0F1B2D" }}>{r.item}</span>{r.meta ? (<span style={{ fontSize: "13px", color: "#4A5A70" }}>{r.meta}</span>) : null}</span></li>
</Fragment>))}
</ul>
</section>
<section aria-labelledby="gSteps" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 id="gSteps" style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>Steps</h2>
<ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
{(v.guide.steps || []).map((st: any, i_st: number) => (<Fragment key={i_st}>
<li style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}><span aria-hidden="true" style={{ flex: "none", width: "32px", height: "32px", borderRadius: "50%", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center" }}>{st.n}</span><span style={{ fontSize: "16px", lineHeight: "1.6", color: "#26364D", paddingTop: "4px" }}>{st.text}</span></li>
</Fragment>))}
</ol>
</section>
<section aria-labelledby="gFees" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
<h2 id="gFees" style={{ margin: "0", gridColumn: "1 / -1", fontSize: "24px", fontWeight: "700" }}>Fees and processing time</h2>
<div style={{ padding: "20px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "10px" }}><span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#0B4FB3" }}>Fee</span><span style={{ fontSize: "16px", lineHeight: "1.6", color: "#0F1B2D" }}>{v.guide.feeLabel}</span>{v.guide.hasFeeParts ? (<><span style={{ display: "flex", flexDirection: "column" }}>{(v.guide.feeParts || []).map((fp: any, i_fp: number) => (<Fragment key={i_fp}><span style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "8px 0", borderTop: "1px solid #D6E2F5", fontSize: "15px" }}><span style={{ color: "#4A5A70" }}>{fp.label}</span><span style={{ fontWeight: "700", fontVariantNumeric: "tabular-nums" }}>{fp.amount}</span></span></Fragment>))}</span></>) : null}</div>
<div style={{ padding: "20px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "10px" }}><span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#0B4FB3" }}>Processing time</span><span style={{ fontSize: "16px", lineHeight: "1.6", color: "#0F1B2D" }}>{v.guide.time}</span>{v.guide.hasTimeNote ? (<span style={{ fontSize: "14px", lineHeight: "1.6", color: "#4A5A70" }}>{v.guide.timeNote}</span>) : null}</div>
</section>
</>) : null}
<section style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "28px", borderRadius: "16px", background: "#0B3F8F", color: "#FFFFFF" }}>
{v.noGuide ? (<><h2 style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>Fees, requirements and processing time</h2>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#DCE6F5", maxWidth: "620px" }}>{"These are listed in the Citizen's Charter on page "}{v.svc.page}. Read that page before you go, and bring what it lists.</p></>) : null}
{v.hasGuide ? (<><h2 style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>Check the Charter before you go</h2>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#DCE6F5", maxWidth: "620px" }}>{"This guide summarizes the Citizen's Charter, "}{v.guide.pages}. The office has the final say on fees and requirements.</p></>) : null}
<div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
<a href={v.svc.pageUrl} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "48px", padding: "0 20px", borderRadius: "10px", background: "#FFFFFF", color: "#0B3F8F", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>{"Open Charter page "}{v.svc.page}{" "}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path></svg></a>
<a href={v.charterPdf} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", minHeight: "48px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "transparent", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", borderColor: "rgba(255,255,255,0.5)" }}>Open full Charter</a>
</div>
</section>
{v.hasRelated ? (<><section style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>{"More in "}{v.svc.section}</h2>
<div style={{ border: "1px solid #E3E9F2", borderRadius: "14px", padding: "0 20px" }}>
{(v.related || []).map((r: any, i_r: number) => (<Fragment key={i_r}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px 20px", padding: "14px 0", borderBottom: "1px solid #EEF2F7" }}>
<span style={{ display: "flex", flexDirection: "column", gap: "3px" }}><a href={r.href} style={{ fontSize: "16px", fontWeight: "600", color: "#0F1B2D", textDecoration: "none" }}>{r.title}</a><span style={{ fontSize: "13px", color: "#4A5A70" }}>{r.meta}</span></span>
<span style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{r.hasGuide ? (<a href={r.href} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>View guide</a>) : null}<a href={r.pageUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>Open Charter page</a></span>
</div>
</Fragment>))}
</div>
</section></>) : null}
<section style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "20px", borderRadius: "12px", background: "#F6F8FB" }}>
<span style={{ fontSize: "15px", fontWeight: "700" }}>Source</span>
{v.noGuide ? (<span style={{ fontSize: "14px", lineHeight: "1.6", color: "#4A5A70" }}>{v.charterTitle}{", section "}{v.svc.sectionNum}{", page "}{v.svc.page}. BetterLumban last checked the source on {v.checkedOn}.</span>) : null}
{v.hasGuide ? (<span style={{ fontSize: "14px", lineHeight: "1.6", color: "#4A5A70" }}>{"Citizen's Charter, "}{v.guide.edition}{", "}{v.guide.pages}. BetterLumban last checked the source on {v.checkedOn}.</span>) : null}
<span style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px" }}><a href={v.hasGuide ? v.guide.sourceUrl : v.svc.pageUrl} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>View source</a><a href={v.reportUrl} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Report a mistake on this page</a></span>
</section>
</div>
<aside className="reveal" data-rv="b1" style={{ opacity: v.rv.b1.o, transform: `translateY(${v.rv.b1.y}px)`, transitionDelay: "140ms", flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "16px" }}>
<div style={{ border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
<span style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{v.contact.label}</span><span style={{ fontSize: "18px", fontWeight: "700" }}>{v.contact.name}</span></span>
<span style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "15px", lineHeight: "1.5" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"></path><circle cx="12" cy="10" r="2.5"></circle></svg><span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Address</span>{v.contact.address}</span></span>
<span style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "15px", lineHeight: "1.5" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg><span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Office hours</span>{v.contact.hours}</span></span>
<span style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "15px", lineHeight: "1.5" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B4FB3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: "2px" }}><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg><span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>Email</span><span style={{ color: v.contact.emailColor }}>{v.contact.emailText}</span></span></span>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "4px" }}>
{(v.contact.phones || []).map((p: any, i_p: number) => (<Fragment key={i_p}>
<a href={`tel:${p.tel}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "48px", padding: "0 20px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>{"Call "}{p.number}</a>
</Fragment>))}
{v.contact.hasEmail ? (<><a href={`mailto:${v.contact.email}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", minHeight: "48px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>Email</a></>) : null}
{v.contact.hasPage ? (<><a href={v.contact.page} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", minHeight: "48px", padding: "0 18px", borderRadius: "10px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>Official page</a></>) : null}
</div>
</div>
</aside>
</div>
</div>

  </>)
}
