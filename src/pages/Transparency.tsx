import { Fragment, useMemo, useState, type ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import Fuse from 'fuse.js'
import Layout from '../components/Layout'
import { useReveal } from '../lib/motion'
import { dpwhProjects, fiscalReports, municipalBudget, procurementAwards, programs, SNAPSHOT_CHECKED_ON } from '../lib/data'
import { fmtDate, fmtPhp, NOT_LISTED, plural, yearOf } from '../lib/format'

const LTP_URL = 'https://lovethephilippines.com/data'
type Tab = 'budget' | 'projects' | 'awards'
const TABS: [Tab, string][] = [['budget', 'Budget and finances'], ['projects', 'Projects and programs'], ['awards', 'Procurement awards']]

const field = (label: string, val: string | null | undefined) =>
  ({ label, value: val ? val : NOT_LISTED, color: val ? '#0F1B2D' : '#4A5A70' })
const uniqDesc = (xs: (string | number)[]) => [...new Set(xs.map(String))].sort().reverse()

/* ---------- Budget and finances ---------- */

type Figure = {
  id: string; fy: number; label: string; amount: string; represents: string; precision: string | null
  source: string; sourceUrl: string; fields: ReturnType<typeof field>[]
}

const budgetFigures: Figure[] = [
  ...municipalBudget.map((b, i): Figure => ({
    id: 'mb' + i, fy: b.fiscal_year, label: b.label, amount: b.amount_php,
    represents: /investment plan/i.test(b.label)
      ? 'Investment-plan amount named in a municipal resolution title. Not confirmation that it was spent.'
      : 'Amount named in the title of a municipal resolution.',
    precision: null,
    source: `${b.number}, ${b.evidence}`,
    sourceUrl: b.source_url,
    fields: [
      field('Fiscal year', 'FY ' + b.fiscal_year), field(b.label, fmtPhp(b.amount_php)),
      field('Resolution', b.number), field('Approval date as listed', fmtDate(b.approved_on_as_listed)),
      field('Municipal record ID', b.municipal_record_ids.join(', ')), field('Evidence', b.evidence),
      field('Note', b.notes), field('Checked', fmtDate(b.checked_on)),
    ],
  })),
  ...fiscalReports.map((f, i): Figure => ({
    id: 'fr' + i, fy: f.fiscal_year, label: f.label, amount: f.amount_php,
    represents: `Reported fiscal figure from the ${f.original_publication}.`,
    precision: f.reported_precision_php > 1 ? `Reported to the nearest ${fmtPhp(String(f.reported_precision_php))}` : 'Secondary source',
    source: f.source_publisher,
    sourceUrl: f.source_url,
    fields: [
      field('Fiscal year', 'FY ' + f.fiscal_year), field(f.label, fmtPhp(f.amount_php)),
      field('Original publication', f.original_publication), field('Publisher', f.source_publisher),
      field('Precision', f.reported_precision_php > 1 ? `Nearest ${fmtPhp(String(f.reported_precision_php))}` : 'To the peso'),
      field('Verification', f.verification), field('Checked', fmtDate(f.checked_on)),
    ],
  })),
].sort((a, b) => b.fy - a.fy)

/* ---------- Projects and programs ---------- */

const STATUS_COLORS: Record<string, [string, string]> = {
  'On-Going': ['#EEF4FD', '#0B3F8F'], Completed: ['#E7F5EC', '#1E6B3A'], 'For Procurement': ['#F1F4F8', '#4A5A70'],
}

const dpwh = [...dpwhProjects].sort((a, b) => b.infrastructure_year - a.infrastructure_year || a.dpwh_contract_id.localeCompare(b.dpwh_contract_id))
const dpwhYears = dpwh.map((p) => p.infrastructure_year)
const dpwhCoverage = `${Math.min(...dpwhYears)}–${Math.max(...dpwhYears)}`

function programAmount(g: (typeof programs)[number]): [string, string] | null {
  if (g.planned_amount_php) return ['Planned amount', g.planned_amount_php]
  if (g.appropriated_amount_php) return ['Appropriated amount', g.appropriated_amount_php]
  if (g.proposed_amount_php) return ['Proposed amount', g.proposed_amount_php]
  return null
}

/* ---------- Procurement awards ---------- */

const awards = [...procurementAwards].sort((a, b) => b.awarded_on.localeCompare(a.awarded_on))
const awardDates = awards.map((a) => a.awarded_on).sort()
const awardCoverage = `${fmtDate(awardDates[0])} to ${fmtDate(awardDates[awardDates.length - 1])}`
const awardFuse = new Fuse(awards, { keys: ['title', 'supplier_as_listed', 'procuring_entity'], threshold: 0.3, ignoreLocation: true })
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
function searchAwards(q: string) {
  const words = norm(q).split(' ').filter(Boolean)
  if (!words.length) return null
  const exact = awards.filter((a) => {
    const h = norm(`${a.title} ${a.supplier_as_listed ?? ''} ${a.procuring_entity}`)
    return words.every((w) => h.includes(w))
  })
  return new Set(exact.length ? exact : awardFuse.search(q).map((r) => r.item))
}

export default function Transparency() {
  const rv = useReveal()
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find(([k]) => k === params.get('tab'))?.[0] ?? 'budget') as Tab
  const [fy, setFy] = useState('')
  const [py, setPy] = useState('')
  const [aq, setAq] = useState('')
  const [ay, setAy] = useState('')
  const [ac, setAc] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const opener = (id: string, openLabel: string) => {
    const isOpen = !!open[id]
    return { isOpen, expanded: isOpen, toggleLabel: isOpen ? 'Hide details' : openLabel, toggle: () => setOpen((o) => ({ ...o, [id]: !o[id] })) }
  }

  const budget = budgetFigures.filter((b) => !fy || String(b.fy) === fy).map((b) => ({
    ...b, ...opener(b.id, 'View details'),
    amountText: fmtPhp(b.amount), amountSize: '30px', amountColor: '#0F1B2D', hasPrecision: !!b.precision,
  }))

  const dpwhRows = dpwh.filter((p) => !py || String(p.infrastructure_year) === py).map((p) => {
    const c = STATUS_COLORS[p.status_in_snapshot] ?? ['#F1F4F8', '#4A5A70']
    const noContract = p.status_in_snapshot === 'For Procurement' && Number(p.contract_cost_php) === 0
    const money = (label: string, val: string | null, missing = NOT_LISTED) =>
      ({ label, value: val ? fmtPhp(val) : missing, color: val ? '#0F1B2D' : '#4A5A70' })
    const later = p.official_award
      ? `DPWH award disclosure lists an award on ${fmtDate(p.official_award.awarded_on)} to ${p.official_award.contractor} for ${fmtPhp(p.official_award.awarded_contract_price_php)}.`
      : null
    const extra = ([
      ['Contractor', p.contractor], ['Funding', p.source_of_funds], ['Start date', p.start_date && fmtDate(p.start_date)],
      ['Target completion', p.target_end_date && fmtDate(p.target_end_date)], ['Completion date', p.actual_end_date && fmtDate(p.actual_end_date)],
      ['Later evidence', later], ['Note', p.note],
    ] as [string, string | null][]).filter((x) => x[1]).map(([label, value]) => ({ label, value }))
    return {
      ...opener(p.dpwh_contract_id, 'View project'),
      contractId: p.dpwh_contract_id, year: p.infrastructure_year, title: p.title,
      status: p.status_in_snapshot, statusBg: c[0], statusFg: c[1],
      snapshot: fmtDate(p.snapshot_retrieved_on),
      progress: p.physical_progress_pct, hasProgress: p.physical_progress_pct != null, noProgress: p.physical_progress_pct == null,
      money: [
        noContract ? { label: 'Contract cost', value: 'No contract in snapshot', color: '#4A5A70' } : money('Contract cost', p.contract_cost_php),
        money('Approved budget', p.approved_budget_php),
      ],
      extra,
      sourceUrl: p.source_url,
      fields: [
        field('Contract ID', p.dpwh_contract_id), field('Year', String(p.infrastructure_year)),
        field('Status in snapshot', p.status_in_snapshot),
        field('Progress in snapshot', p.physical_progress_pct == null ? null : p.physical_progress_pct + '%'),
        field('Snapshot date', fmtDate(p.snapshot_retrieved_on)), field('Type of work', p.type_of_work),
        field('Contract cost', noContract ? null : p.contract_cost_php && fmtPhp(p.contract_cost_php)),
        field('Approved budget', p.approved_budget_php && fmtPhp(p.approved_budget_php)),
        field('Reported payments (as listed)', p.amount_paid_php_as_reported && fmtPhp(p.amount_paid_php_as_reported)),
        field('Award date', p.award_date && fmtDate(p.award_date)), field('Contractor', p.contractor),
        field('Program', p.program), field('Funding', p.source_of_funds),
        field('Start date', p.start_date && fmtDate(p.start_date)), field('Target completion', p.target_end_date && fmtDate(p.target_end_date)),
        field('Completion date', p.actual_end_date && fmtDate(p.actual_end_date)),
        field('Later evidence', later), field('Checked', fmtDate(p.checked_on)),
      ],
    }
  })

  const programRows = programs.filter((g) => !py || String(g.year) === py).map((g, i) => {
    const amt = programAmount(g)
    return {
      ...opener('g' + i, 'View program'),
      year: g.year, title: g.title, scope: g.scope, evidence: g.evidence,
      hasAmount: !!amt, amountLabel: amt?.[0], amountText: amt ? fmtPhp(amt[1]) : '',
      hasService: !!g.service_url, serviceUrl: g.service_url, sourceUrl: g.source_url,
      fields: [
        field('Year', String(g.year)), field('Scope', g.scope), field('Evidence', g.evidence),
        field(amt?.[0] ?? 'Amount', amt && fmtPhp(amt[1])), field('Document', g.document_number),
        field('Municipal record ID', g.municipal_record_id != null ? String(g.municipal_record_id) : null),
        field('Related service', g.service_url ? "In the Citizen's Charter" : null), field('Checked', fmtDate(g.checked_on)),
      ],
    }
  })

  const awardHits = useMemo(() => searchAwards(aq), [aq])
  const awardRows = awards.filter((a) =>
    (!ay || yearOf(a.awarded_on) === ay) && (!ac || a.classification_as_listed === ac) && (!awardHits || awardHits.has(a)),
  ).map((a) => ({
    title: a.title, entity: a.procuring_entity, date: fmtDate(a.awarded_on), amountText: fmtPhp(a.award_amount_php),
    cls: a.classification_as_listed, supplierText: a.supplier_as_listed || NOT_LISTED,
    supplierColor: a.supplier_as_listed ? '#0F1B2D' : '#4A5A70', sourceUrl: a.source_url,
  }))

  const pCount = dpwhRows.length + programRows.length
  const v = {
    rv,
    tabs: TABS.map(([k, label]) => {
      const on = tab === k
      return {
        label, selected: on, bg: on ? '#FFFFFF' : 'rgba(255,255,255,0.08)', fg: on ? '#0B3F8F' : '#FFFFFF',
        border: on ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
        pick: () => setParams(k === 'budget' ? {} : { tab: k }, { replace: true, preventScrollReset: true }),
      }
    }),
    isBudget: tab === 'budget', isProjects: tab === 'projects', isAwards: tab === 'awards',
    fy, py, aq, ay, ac,
    fyOptions: uniqDesc(budgetFigures.map((b) => b.fy)),
    pyOptions: uniqDesc([...dpwh.map((p) => p.infrastructure_year), ...programs.map((g) => g.year)]),
    ayOptions: uniqDesc(awards.map((a) => yearOf(a.awarded_on))),
    acOptions: [...new Set(awards.map((a) => a.classification_as_listed))].sort(),
    setFy: (e: ChangeEvent<HTMLSelectElement>) => setFy(e.target.value),
    setPy: (e: ChangeEvent<HTMLSelectElement>) => setPy(e.target.value),
    setAq: (e: ChangeEvent<HTMLInputElement>) => setAq(e.target.value),
    setAy: (e: ChangeEvent<HTMLSelectElement>) => setAy(e.target.value),
    setAc: (e: ChangeEvent<HTMLSelectElement>) => setAc(e.target.value),
    clearBudget: () => setFy(''),
    clearProjects: () => setPy(''),
    clearAwards: () => { setAq(''); setAy(''); setAc('') },
    budget, budgetFiltered: !!fy, budgetEmpty: budget.length === 0, budgetText: plural(budget.length, 'figure'),
    budgetFootnote: 'Figures are shown one by one because some describe overlapping funds or plans; they should not be added up. The overall FY 2025 budget and the signed budget schedules have not been found yet. Resolution figures come from the Sangguniang Bayan catalog on lumbanlaguna.com; reported fiscal figures are BLGF data as reported by TalaanPH.',
    dpwh: dpwhRows, programs: programRows, hasDpwh: dpwhRows.length > 0, hasPrograms: programRows.length > 0,
    projectsFiltered: !!py, projectsEmpty: pCount === 0,
    projectsText: plural(dpwhRows.length, 'project') + ' · ' + plural(programRows.length, 'program'),
    dpwhCoverage,
    awards: awardRows, hasAwards: awardRows.length > 0, awardsFiltered: !!(aq.trim() || ay || ac),
    awardsEmpty: awardRows.length === 0, awardsText: plural(awardRows.length, 'award'), awardCoverage,
    ltpUrl: LTP_URL,
    checkedOn: fmtDate(SNAPSHOT_CHECKED_ON),
  }

  return (
    <Layout pageBg="#F6F8FB">
      <Body v={v} />
    </Layout>
  )
}

// Markup ported from design/pages/transparency.dc.html
function Body({ v }: { v: any }) {
  return (<>
<section style={{ position: "relative", overflow: "hidden", background: "#0B3F8F", color: "#FFFFFF" }}>
<img src="/photos/lake-caliraya.jpg" alt="" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", display: "block" }} />
<div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(8,40,96,0.94) 0%, rgba(8,40,96,0.82) 45%, rgba(8,40,96,0.5) 100%)" }}></div>
<span style={{ position: "absolute", right: "24px", bottom: "12px", fontSize: "11px", color: "rgba(255,255,255,0.8)" }}>Photo: Judgefloro, CC0, via Wikimedia Commons</span>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 48px", display: "flex", flexDirection: "column", gap: "16px" }}>
<nav className="reveal" aria-label="Breadcrumb" data-rv="h0" style={{ opacity: v.rv.h0.o, transform: `translateY(${v.rv.h0.y}px)`, transitionDelay: "0ms", fontSize: "14px", color: "#DCE6F5" }}><a href="/" style={{ color: "#FFFFFF" }}>Home</a> <span aria-hidden="true">/</span>{" "}Transparency</nav>
<h1 className="reveal" data-rv="h1" style={{ opacity: v.rv.h1.o, transform: `translateY(${v.rv.h1.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em" }}>Transparency</h1>
<p className="reveal" data-rv="h2" style={{ opacity: v.rv.h2.o, transform: `translateY(${v.rv.h2.y}px)`, transitionDelay: "0ms", margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#DCE6F5", maxWidth: "700px" }}>Budgets and fiscal reports, public works and programs, and procurement awards. Every amount says what it is and where it came from.</p>
<div className="reveal" role="tablist" aria-label="Transparency records" data-rv="h3" style={{ opacity: v.rv.h3.o, transform: `translateY(${v.rv.h3.y}px)`, transitionDelay: "0ms", display: "flex", flexWrap: "wrap", gap: "8px" }}>
{(v.tabs || []).map((t: any, i_t: number) => (<Fragment key={i_t}><button type="button" role="tab" aria-selected={t.selected} onClick={t.pick} style={{ font: "inherit", fontSize: "15px", fontWeight: "700", minHeight: "48px", padding: "0 18px", borderRadius: "10px", cursor: "pointer", border: `1px solid ${t.border}`, background: t.bg, color: t.fg }}>{t.label}</button></Fragment>))}
</div>
</div>
</section>
<div className="reveal" data-rv="b0" style={{ opacity: v.rv.b0.o, transform: `translateY(${v.rv.b0.y}px)`, transitionDelay: "0ms", maxWidth: "1200px", margin: "0 auto", padding: "40px 24px 72px", display: "flex", flexDirection: "column", gap: "20px" }}>

{v.isBudget ? (<>
<section role="tabpanel" aria-label="Budget and finances" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}><span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>Budget and finances</span><h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Budgets, reports and plans</h2>
<p style={{ margin: "0", fontSize: "15px", color: "#4A5A70", maxWidth: "640px" }}>Approved budgets, reported fiscal figures and investment plans are different things. Each card names which one it is.</p></div>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", padding: "8px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E9F2" }}><label htmlFor="fyFilter" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by fiscal year</label>
<select id="fyFilter" value={v.fy} onChange={v.setFy} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All fiscal years</option>{(v.fyOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
</div>
</div>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px 16px", minHeight: "40px" }}><span aria-live="polite" style={{ fontSize: "15px", color: "#4A5A70" }}>{v.budgetText}</span>{v.budgetFiltered ? (<><button type="button" onClick={v.clearBudget} style={{ font: "inherit", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", background: "transparent", border: "0", cursor: "pointer", minHeight: "40px", padding: "0 4px" }}>Clear filters</button></>) : null}</div>
{v.budgetEmpty ? (<><div style={{ background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}><span style={{ fontSize: "20px", fontWeight: "700" }}>No matching records</span><span style={{ fontSize: "15px", color: "#4A5A70" }}>Try a different word, year or filter.</span><button type="button" onClick={v.clearBudget} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer", fontFamily: "inherit" }}>Clear filters</button></div></>) : null}
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px", alignItems: "start" }}>
{(v.budget || []).map((b: any, i_b: number) => (<Fragment key={i_b}>
<article className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}><span style={{ fontSize: "14px", fontWeight: "700", color: "#0B3F8F" }}>{b.label}</span><span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px" }}>{"FY "}{b.fy}</span></div>
<span style={{ fontSize: b.amountSize, fontWeight: "700", letterSpacing: "-0.02em", color: b.amountColor, fontVariantNumeric: "tabular-nums" }}>{b.amountText}</span>
<span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A5A70" }}>{b.represents}</span>
{b.hasPrecision ? (<><span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", color: "#7A5418", background: "#FFF6E5", border: "1px solid #F0D49B", borderRadius: "999px", padding: "3px 10px" }}>{b.precision}</span></>) : null}
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Source: "}{b.source}</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}><button type="button" onClick={b.toggle} aria-expanded={b.expanded} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>{b.toggleLabel}</button><a href={b.sourceUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>View source</a></div>
{b.isOpen ? (<><dl style={{ margin: "4px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px 20px", padding: "16px", borderRadius: "12px", background: "#F6F8FB" }}>{(b.fields || []).map((f: any, i_f: number) => (<Fragment key={i_f}><div style={{ display: "flex", flexDirection: "column", gap: "3px" }}><dt style={{ fontSize: "12px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</dt><dd style={{ margin: "0", fontSize: "15px", lineHeight: "1.45", color: f.color }}>{f.value}</dd></div></Fragment>))}</dl></>) : null}
</article>
</Fragment>))}
</div>
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>{v.budgetFootnote}</p>
</section>
</>) : null}

{v.isProjects ? (<>
<section role="tabpanel" aria-label="Projects and programs" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px 24px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}><span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>Projects and programs</span><h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Public works and programs in Lumban</h2>
<p style={{ margin: "0", fontSize: "15px", color: "#4A5A70", maxWidth: "640px" }}>Status and progress are as of each project's snapshot date, not today.</p></div>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", padding: "8px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E9F2" }}><label htmlFor="pyFilter" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by year</label>
<select id="pyFilter" value={v.py} onChange={v.setPy} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All years</option>{(v.pyOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
</div>
</div>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px 16px", minHeight: "40px" }}><span aria-live="polite" style={{ fontSize: "15px", color: "#4A5A70" }}>{v.projectsText}</span>{v.projectsFiltered ? (<><button type="button" onClick={v.clearProjects} style={{ font: "inherit", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", background: "transparent", border: "0", cursor: "pointer", minHeight: "40px", padding: "0 4px" }}>Clear filters</button></>) : null}</div>
{v.projectsEmpty ? (<><div style={{ background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}><span style={{ fontSize: "20px", fontWeight: "700" }}>No matching records</span><span style={{ fontSize: "15px", color: "#4A5A70" }}>Try a different word, year or filter.</span><button type="button" onClick={v.clearProjects} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer", fontFamily: "inherit" }}>Clear filters</button></div></>) : null}
{v.hasDpwh ? (<>
<h3 style={{ margin: "8px 0 0", fontSize: "20px", fontWeight: "700" }}>DPWH projects</h3>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px", alignItems: "start" }}>
{(v.dpwh || []).map((p: any, i_p: number) => (<Fragment key={i_p}>
<article className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "center" }}><span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px" }}>{p.contractId}</span><span style={{ fontSize: "13px", color: "#4A5A70" }}>{p.year}</span></div>
<h4 style={{ margin: "0", fontSize: "17px", fontWeight: "700", lineHeight: "1.4" }}>{p.title}</h4>
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", alignItems: "center" }}><span style={{ fontSize: "13px", fontWeight: "700", borderRadius: "999px", padding: "3px 10px", background: p.statusBg, color: p.statusFg }}>{p.status}</span><span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Snapshot date: "}{p.snapshot}</span></div>
{p.hasProgress ? (<><div style={{ display: "flex", flexDirection: "column", gap: "6px" }}><span style={{ height: "8px", borderRadius: "4px", background: "#EEF4FD", overflow: "hidden" }}><span style={{ display: "block", height: "8px", borderRadius: "4px", background: "#0B4FB3", width: `${p.progress}%` }}></span></span><span style={{ fontSize: "13px", color: "#0F1B2D", fontWeight: "600" }}>{p.progress}% complete</span></div></>) : null}
{p.noProgress ? (<><span style={{ fontSize: "13px", color: "#4A5A70", border: "1px dashed #C9D6EA", borderRadius: "8px", padding: "6px 10px", alignSelf: "flex-start" }}>Progress not listed</span></>) : null}
<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
{(p.money || []).map((m: any, i_m: number) => (<Fragment key={i_m}><div style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "10px 12px", borderRadius: "10px", background: "#F6F8FB" }}><span style={{ fontSize: "12px", color: "#4A5A70" }}>{m.label}</span><span style={{ fontSize: "16px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: m.color }}>{m.value}</span></div></Fragment>))}
</div>
{(p.extra || []).map((x: any, i_x: number) => (<Fragment key={i_x}><span style={{ fontSize: "13px", color: "#4A5A70" }}><strong style={{ color: "#0F1B2D", fontWeight: "600" }}>{x.label}:</strong>{" "}{x.value}</span></Fragment>))}
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}><button type="button" onClick={p.toggle} aria-expanded={p.expanded} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>{p.toggleLabel}</button><a href={p.sourceUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>View source</a></div>
{p.isOpen ? (<><dl style={{ margin: "4px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px 20px", padding: "16px", borderRadius: "12px", background: "#F6F8FB" }}>{(p.fields || []).map((f: any, i_f: number) => (<Fragment key={i_f}><div style={{ display: "flex", flexDirection: "column", gap: "3px" }}><dt style={{ fontSize: "12px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</dt><dd style={{ margin: "0", fontSize: "15px", lineHeight: "1.45", color: f.color }}>{f.value}</dd></div></Fragment>))}</dl></>) : null}
</article>
</Fragment>))}
</div>
<span style={{ fontSize: "13px", color: "#4A5A70" }}>{"Infrastructure years "}{v.dpwhCoverage}{". Project records from DPWH, via the "}<a href={v.ltpUrl}>Love the Philippines</a>{" snapshot (CC BY 4.0). BetterLumban last checked the DPWH listing on "}{v.checkedOn}{". That is separate from each project's snapshot date."}</span>
</>) : null}
{v.hasPrograms ? (<>
<h3 style={{ margin: "16px 0 0", fontSize: "20px", fontWeight: "700" }}>Programs and funding</h3>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px", alignItems: "start" }}>
{(v.programs || []).map((g: any, i_g: number) => (<Fragment key={i_g}>
<article className="card" style={{ background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "16px", padding: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ fontSize: "13px", fontWeight: "700", color: "#0B4FB3", background: "#EEF4FD", borderRadius: "6px", padding: "3px 8px", alignSelf: "flex-start" }}>{g.year}</span>
<h4 style={{ margin: "0", fontSize: "17px", fontWeight: "700", lineHeight: "1.4" }}>{g.title}</h4>
<span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A5A70" }}>{g.scope}</span>
{g.hasAmount ? (<><div style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "10px 12px", borderRadius: "10px", background: "#F6F8FB", alignSelf: "flex-start" }}><span style={{ fontSize: "12px", color: "#4A5A70" }}>{g.amountLabel}</span><span style={{ fontSize: "16px", fontWeight: "700", fontVariantNumeric: "tabular-nums" }}>{g.amountText}</span></div></>) : null}
<span style={{ fontSize: "13px", color: "#4A5A70" }}><strong style={{ color: "#0F1B2D", fontWeight: "600" }}>Evidence:</strong>{" "}{g.evidence}</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}><button type="button" onClick={g.toggle} aria-expanded={g.expanded} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>{g.toggleLabel}</button><a href={g.sourceUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>View source</a>{g.hasService ? (<><a href={g.serviceUrl} style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#0B4FB3", fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit" }}>View service</a></>) : null}</div>
{g.isOpen ? (<><dl style={{ margin: "4px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px 20px", padding: "16px", borderRadius: "12px", background: "#F6F8FB" }}>{(g.fields || []).map((f: any, i_f: number) => (<Fragment key={i_f}><div style={{ display: "flex", flexDirection: "column", gap: "3px" }}><dt style={{ fontSize: "12px", fontWeight: "700", color: "#4A5A70", textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</dt><dd style={{ margin: "0", fontSize: "15px", lineHeight: "1.45", color: f.color }}>{f.value}</dd></div></Fragment>))}</dl></>) : null}
</article>
</Fragment>))}
</div>
</>) : null}
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>Proposals, appropriations and approvals are shown with the wording their sources support. They do not confirm that work was done.</p>
</section>
</>) : null}

{v.isAwards ? (<>
<section role="tabpanel" aria-label="Procurement awards" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}><span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#0B4FB3", paddingBottom: "4px" }}>Procurement awards</span><h2 style={{ margin: "0", fontSize: "28px", fontWeight: "700" }}>Who won Lumban's contracts</h2>
<p style={{ margin: "0", fontSize: "15px", color: "#4A5A70", maxWidth: "640px" }}>Awards posted for Lumban procuring entities. The supplier is shown when the listing names one.</p></div>
<div role="search" style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", padding: "8px", borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E3E9F2" }}><label htmlFor="awardSearch" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search awards</label>
<div style={{ flex: "1 1 260px", display: "flex", alignItems: "center", gap: "10px", padding: "0 12px", color: "#4A5A70" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><input id="awardSearch" type="search" value={v.aq} onChange={v.setAq} placeholder="Search awards" style={{ flex: "1", minWidth: "0", border: "0", outline: "none", font: "inherit", fontSize: "16px", color: "#0F1B2D", padding: "12px 0", background: "transparent" }} /></div>
<label htmlFor="ayFilter" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by year</label>
<select id="ayFilter" value={v.ay} onChange={v.setAy} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All years</option>{(v.ayOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
<label htmlFor="acFilter" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Filter by classification</label>
<select id="acFilter" value={v.ac} onChange={v.setAc} style={{ flex: "0 1 200px", minHeight: "48px", border: "1px solid #DCE4EF", borderRadius: "10px", padding: "0 12px", font: "inherit", fontSize: "15px", color: "#0F1B2D", background: "#F6F8FB", cursor: "pointer" }}><option value="">All classifications</option>{(v.acOptions || []).map((o: any, i_o: number) => (<Fragment key={i_o}><option value={o}>{o}</option></Fragment>))}</select>
</div>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px 16px", minHeight: "40px" }}><span aria-live="polite" style={{ fontSize: "15px", color: "#4A5A70" }}>{v.awardsText}</span>{v.awardsFiltered ? (<><button type="button" onClick={v.clearAwards} style={{ font: "inherit", fontSize: "14px", fontWeight: "700", color: "#0B4FB3", background: "transparent", border: "0", cursor: "pointer", minHeight: "40px", padding: "0 4px" }}>Clear filters</button></>) : null}</div>
{v.awardsEmpty ? (<><div style={{ background: "#FFFFFF", border: "2px dashed #C9D6EA", borderRadius: "16px", padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", textAlign: "center" }}><span style={{ fontSize: "20px", fontWeight: "700" }}>No matching records</span><span style={{ fontSize: "15px", color: "#4A5A70" }}>Try a different word, year or filter.</span><button type="button" onClick={v.clearAwards} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "44px", padding: "0 18px", borderRadius: "10px", background: "#0B4FB3", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", textDecoration: "none", border: "0", cursor: "pointer", fontFamily: "inherit" }}>Clear filters</button></div></>) : null}
{v.hasAwards ? (<>
<div style={{ overflowX: "auto", background: "#FFFFFF", border: "1px solid #E3E9F2", borderRadius: "14px" }}>
<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "15px", minWidth: "980px" }}>
<thead><tr style={{ background: "#EEF4FD", textAlign: "left" }}><th scope="col" style={{ padding: "14px 16px", fontWeight: "700" }}>Award</th><th scope="col" style={{ padding: "14px 16px", fontWeight: "700" }}>Procuring entity</th><th scope="col" style={{ padding: "14px 16px", fontWeight: "700" }}>Award date</th><th scope="col" style={{ padding: "14px 16px", fontWeight: "700", textAlign: "right" }}>Award amount</th><th scope="col" style={{ padding: "14px 16px", fontWeight: "700" }}>Classification</th><th scope="col" style={{ padding: "14px 16px", fontWeight: "700" }}>Supplier</th><th scope="col" style={{ padding: "14px 16px" }}><span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Source</span></th></tr></thead>
<tbody>
{(v.awards || []).map((a: any, i_a: number) => (<Fragment key={i_a}>
<tr style={{ borderTop: "1px solid #EEF2F7", verticalAlign: "top" }}><td style={{ padding: "14px 16px", fontWeight: "600", lineHeight: "1.4", maxWidth: "280px" }}>{a.title}</td><td style={{ padding: "14px 16px", color: "#4A5A70" }}>{a.entity}</td><td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>{a.date}</td><td style={{ padding: "14px 16px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: "700", whiteSpace: "nowrap" }}>{a.amountText}</td><td style={{ padding: "14px 16px" }}><span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A5A70", border: "1px solid #DCE4EF", borderRadius: "999px", padding: "2px 8px" }}>{a.cls}</span></td><td style={{ padding: "14px 16px", color: a.supplierColor }}>{a.supplierText}</td><td style={{ padding: "14px 16px", textAlign: "right" }}><a href={a.sourceUrl} style={{ fontSize: "14px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap" }}>View award source</a></td></tr>
</Fragment>))}
</tbody>
</table>
</div>
</>) : null}
<p style={{ margin: "0", fontSize: "13px", color: "#4A5A70" }}>{"Coverage: municipal awards dated "}{v.awardCoverage}{". Award records from PhilGEPS, via "}<a href={v.ltpUrl}>Love the Philippines</a>{" (CC BY 4.0). An award is not proof that the work was completed or paid. BetterLumban last checked the award listings on "}{v.checkedOn}.</p>
</section>
</>) : null}
</div>

  </>)
}
