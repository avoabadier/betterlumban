import { Fragment } from 'react'
import Layout from '../components/Layout'
import { useReveal } from '../lib/motion'
import { barangays, censusYear, contacts, officials, SNAPSHOT_CHECKED_ON } from '../lib/data'
import { fmtDate, nameCase } from '../lib/format'

const isExec = (role: string) => /^Municipal (Vice )?Mayor$/.test(role)
const isElected = (role: string) => !/secretary/i.test(role)

function initials(name: string) {
  const parts = nameCase(name).replace(/,?\s+Jr\.?$/i, '').split(/\s+/)
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
const displayName = (o: { name: string; role: string }) => (isElected(o.role) ? 'Hon. ' : '') + nameCase(o.name)

export default function Government() {
  const rv = useReveal()
  const exec = officials.filter((o) => isExec(o.role))
  const council = officials.filter((o) => !isExec(o.role))
  const v = {
    rv,
    execSource: exec[0]?.source_url,
    councilSource: council[0]?.source_url,
    executive: exec.map((o) => ({
      name: displayName(o), role: o.role, initials: initials(o.name),
      details: o.details_as_listed.join('; '), hasDetails: o.details_as_listed.length > 0,
    })),
    council: council.map((o) => ({
      name: displayName(o), role: o.role, initials: initials(o.name),
      committees: o.details_as_listed.join('; '), hasCommittees: o.details_as_listed.length > 0,
    })),
    contacts: contacts.map((c) => {
      const many = c.phones.length > 1
      return {
        name: c.office,
        phones: c.phones.map((p) => ({ number: p, tel: p.replace(/[^\d+]/g, ''), callLabel: many ? 'Call ' + p : 'Call' })),
        email: c.email, address: c.address, hours: c.hours, page: c.social_url, note: c.note,
        hasEmail: !!c.email, hasAddress: !!c.address, hasHours: !!c.hours, hasPage: !!c.social_url, hasNote: !!c.note,
      }
    }),
    contactSource: contacts[0]?.source_url,
    psaSource: barangays[0]?.source_url,
    censusYear,
    checkedOn: fmtDate(SNAPSHOT_CHECKED_ON),
    barangays: barangays.map((b) => {
      const urban = b.urban_rural === 'Urban'
      return {
        name: b.name, pop: b.population.toLocaleString('en-US'), year: b.census_year, psgc: b.psgc,
        cls: b.urban_rural, classBg: urban ? '#EEF4FD' : '#F1F4F8', classFg: urban ? '#0B3F8F' : '#4A5A70',
      }
    }),
  }
  return (
    <Layout pageBg="#F6F8FB">
      <Body v={v} />
    </Layout>
  )
}

// Markup ported from design/pages/government.dc.html
function Body({ v }: { v: any }) {
  return (<>
<section style={{ position: "relative", overflow: "hidden", background: "#0B3F8F", color: "#FFFFFF" }}>
<img src="/photos/san-sebastian-church.jpg" alt="" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%", display: "block" }} />
<div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(8,40,96,0.94) 0%, rgba(8,40,96,0.82) 45%, rgba(8,40,96,0.5) 100%)" }}></div>
<span style={{ position: "absolute", right: "24px", bottom: "12px", fontSize: "11px", color: "rgba(255,255,255,0.8)" }}>Photo: Ramon FVelasquez, CC BY-SA 3.0, via Wikimedia Commons</span>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 48px", display: "flex", flexDirection: "column", gap: "14px" }}>
<nav className="reveal" aria-label="Breadcrumb" data-rv="h0" style={{ opacity: v.rv.h0.o, transform: `translateY(${v.rv.h0.y}px)`, transitionDelay: "0ms", fontSize: "14px", color: "#DCE6F5" }}><a href="/" style={{ color: "#FFFFFF" }}>Home</a> <span aria-hidden="true">/</span>{" "}Government</nav>
<h1 className="reveal" data-rv="h1" style={{ opacity: v.rv.h1.o, transform: `translateY(${v.rv.h1.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em" }}>Your local government</h1>
<p className="reveal" data-rv="h2" style={{ opacity: v.rv.h2.o, transform: `translateY(${v.rv.h2.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#DCE6F5", maxWidth: "680px" }}>Elected officials for 2025–2028 and their committees, office contacts and hotlines, and all 16 barangays.</p>
</div>
</section>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 72px", display: "flex", flexDirection: "column", gap: "48px" }}>

<section id="officials" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div className="reveal" data-rv="b0" style={{ opacity: v.rv.b0.o, transform: `translateY(${v.rv.b0.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px 24px" }}>
<h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Executive</h2>
<a href={v.execSource} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>View source: municipal roster</a>
</div>
<div className="reveal" data-rv="b1" style={{ opacity: v.rv.b1.o, transform: `translateY(${v.rv.b1.y}px)`, transitionDelay: "120ms", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
{(v.executive || []).map((e: any, i_e: number) => (<Fragment key={i_e}>
<div style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "24px", display: "flex", gap: "20px", alignItems: "center" }}>
<div aria-hidden="true" style={{ width: "88px", height: "88px", borderRadius: "50%", border: "2px dashed #8FB0E6", background: "#EEF4FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", fontWeight: "700", color: "#0B3F8F", flex: "none" }}>{e.initials}</div>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", textTransform: "uppercase", letterSpacing: "0.06em" }}>{e.role}</span>
<span style={{ fontSize: "22px", fontWeight: "700" }}>{e.name}</span>
{e.hasDetails ? (<><span style={{ fontSize: "14px", color: "#4A5A70" }}>{e.details}</span></>) : null}
</div>
</div>
</Fragment>))}
</div>
</section>

<section style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div className="reveal" data-rv="b2" style={{ opacity: v.rv.b2.o, transform: `translateY(${v.rv.b2.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px 24px" }}>
<h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Sangguniang Bayan</h2>
<a href={v.councilSource} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>View source: municipal roster</a>
</div>
<div className="reveal" data-rv="b3" style={{ opacity: v.rv.b3.o, transform: `translateY(${v.rv.b3.y}px)`, transitionDelay: "120ms", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: "14px" }}>
{(v.council || []).map((c: any, i_c: number) => (<Fragment key={i_c}>
<div className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "14px", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
<div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
<span aria-hidden="true" style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#EEF4FD", color: "#0B3F8F", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{c.initials}</span>
<span style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "16px", fontWeight: "700", lineHeight: "1.3" }}>{c.name}</span><span style={{ fontSize: "13px", color: "#0B4FB3", fontWeight: "600" }}>{c.role}</span></span>
</div>
{c.hasCommittees ? (<><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A5A70", borderTop: "1px dashed #C9D6EA", paddingTop: "10px" }}>{c.committees}</span></>) : null}
</div>
</Fragment>))}
</div>
</section>

<section id="contacts" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div className="reveal" data-rv="b4" style={{ opacity: v.rv.b4.o, transform: `translateY(${v.rv.b4.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px 24px" }}>
<h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Offices and hotlines</h2>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>Only details the source lists are shown</span>
</div>
<div className="reveal" data-rv="b5" style={{ opacity: v.rv.b5.o, transform: `translateY(${v.rv.b5.y}px)`, transitionDelay: "120ms", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "14px" }}>
{(v.contacts || []).map((o: any, i_o: number) => (<Fragment key={i_o}>
<div className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "14px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ fontSize: "17px", fontWeight: "700", lineHeight: "1.3" }}>{o.name}</span>
<div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", lineHeight: "1.5", color: "#4A5A70" }}>
{(o.phones || []).map((p: any, i_p: number) => (<Fragment key={i_p}><span style={{ fontVariantNumeric: "tabular-nums", color: "#0F1B2D", fontWeight: "600" }}>{p.number}</span></Fragment>))}
{o.hasEmail ? (<><span>{o.email}</span></>) : null}
{o.hasAddress ? (<><span>{o.address}</span></>) : null}
{o.hasHours ? (<><span>{o.hours}</span></>) : null}
{o.hasNote ? (<><span style={{ fontSize: "13px", fontStyle: "italic" }}>{o.note}</span></>) : null}
</div>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "auto", paddingTop: "4px" }}>
{(o.phones || []).map((p: any, i_p: number) => (<Fragment key={i_p}><a href={`tel:${p.tel}`} aria-label={`Call ${o.name} at ${p.number}`} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>{p.callLabel}</a></Fragment>))}
{o.hasEmail ? (<><a href={`mailto:${o.email}`} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Email</a></>) : null}
{o.hasPage ? (<><a href={o.page} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>Official page</a></>) : null}
</div>
</div>
</Fragment>))}
</div>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Numbers and details as listed on "}<a href={v.contactSource}>lumbanlaguna.com/contact</a>{", checked "}{v.checkedOn}.</span>
</section>

<section id="barangays" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div className="reveal" data-rv="b6" style={{ opacity: v.rv.b6.o, transform: `translateY(${v.rv.b6.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px 24px" }}>
<h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Barangays</h2>
<span style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "baseline" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>PSA census and PSGC listing</span><a href={v.psaSource} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>View PSA source</a></span>
</div>
<div className="reveal" data-rv="b7" style={{ opacity: v.rv.b7.o, transform: `translateY(${v.rv.b7.y}px)`, transitionDelay: "120ms", overflowX: "auto", background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "14px" }}>
<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "15px", minWidth: "680px" }}>
<thead><tr style={{ background: "#EEF4FD", textAlign: "left" }}><th scope="col" style={{ padding: "14px 18px", fontWeight: "700" }}>Barangay</th><th scope="col" style={{ padding: "14px 18px", fontWeight: "700" }}>PSGC code</th><th scope="col" style={{ padding: "14px 18px", fontWeight: "700" }}>Classification</th><th scope="col" style={{ padding: "14px 18px", fontWeight: "700", textAlign: "right" }}>Population</th><th scope="col" style={{ padding: "14px 18px", fontWeight: "700" }}>Census year</th></tr></thead>
<tbody>
{(v.barangays || []).map((b: any, i_b: number) => (<Fragment key={i_b}>
<tr style={{ borderTop: "1px solid #EEF2F7" }}><td style={{ padding: "12px 18px", fontWeight: "600" }}>{b.name}</td><td style={{ padding: "12px 18px", color: "#4A5A70", fontVariantNumeric: "tabular-nums" }}>{b.psgc}</td><td style={{ padding: "12px 18px" }}><span style={{ fontSize: "13px", fontWeight: "700", borderRadius: "999px", padding: "3px 10px", background: b.classBg, color: b.classFg }}>{b.cls}</span></td><td style={{ padding: "12px 18px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{b.pop}</td><td style={{ padding: "12px 18px", color: "#4A5A70" }}>{b.year}</td></tr>
</Fragment>))}
</tbody>
</table>
</div>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Population from the "}{v.censusYear}{" census. PSGC codes and urban or rural classification from the PSA, checked "}{v.checkedOn}.</span>
</section>
</div>

  </>)
}
