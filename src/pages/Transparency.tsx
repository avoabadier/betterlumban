import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Fuse from 'fuse.js'
import projectTitles from '../../data/project-titles.json'
import Layout from '../components/Layout'
import PageHero from '../components/PageHero'
import SearchField from '../components/SearchField'
import {
  bidNotices, dpwhProjects, fiscalReports, municipalBudget, procurementAwards, procurementTotals, programs,
  type BidNotice, type BudgetItem, type DpwhProject, type Program,
} from '../lib/spending'
import { fmtDate, fmtPhp, fmtPhpShort, listingCase, NOT_LISTED, plural, yearOf } from '../lib/format'

const LTP_URL = 'https://lovethephilippines.com/data'
const PHILGEPS_URL = 'https://philgeps.gov.ph/CmsHomePages/open-data'
const CONTACT_URL = 'https://www.lumbanlaguna.com/contact'
type Tab = 'budget' | 'projects' | 'awards'

/** Whole pesos when the source gives no centavos, otherwise exactly as supplied. */
const pesos = (s: string | null | undefined) => fmtPhp(s?.replace(/\.00$/, ''))
const percent = (part: number, whole: number) => Math.round((part / whole) * 100)

/* ---------- Budget ---------- */

const isGeneralFund = (b: BudgetItem) => b.label === 'General Fund annual budget'
const generalFund = municipalBudget.filter(isGeneralFund).sort((a, b) => b.fiscal_year - a.fiscal_year)
const newest = generalFund[0]
const oldest = generalFund[generalFund.length - 1]
const growth = percent(Number(newest.amount_php) - Number(oldest.amount_php), Number(oldest.amount_php))
const fundPeak = Math.max(...generalFund.map((b) => Number(b.amount_php)))
const fundYears = Array.from({ length: newest.fiscal_year - oldest.fiscal_year + 1 }, (_, i) => newest.fiscal_year - i)

const otherBudgets = municipalBudget.filter((b) => !isGeneralFund(b))
  .sort((a, b) => b.fiscal_year - a.fiscal_year || Number(b.amount_php) - Number(a.amount_php))
const BUDGET_NAMES: Record<string, string> = {
  '20% Development Fund programs, projects and activities': 'Projects under the 20% Development Fund',
  'Local economic enterprises annual budget': 'Local economic enterprises',
  'Gender and Development plan budget': 'Gender and Development plan',
  'Supplemental budget No. 1': 'Supplemental Budget No. 1',
  'Supplemental Annual Investment Plan funded by economic enterprise savings': 'Extra investment plan from economic enterprise savings',
  'Supplemental investment plan funded by savings': 'Extra investment plan from savings',
  'Disaster preparedness supplemental budget': 'Extra budget for disaster preparedness',
}
/** "RESOLUTION NO. 153-A, S. 2026" -> ["153-A", "2026"] */
const resolutionOf = (b: BudgetItem) => [/\d+(-[A-Z])?/.exec(b.number)?.[0] ?? b.number, /20\d\d/.exec(b.number)?.[0] ?? '']
function ResolutionLink({ item, long = false }: { item: BudgetItem; long?: boolean }) {
  const [no, year] = resolutionOf(item)
  return long ? <a href={item.source_url}>Resolution {no} of {year}</a> : <><a href={item.source_url}>Resolution {no}</a> of {year}</>
}

const fiscal = (label: string) => fiscalReports.find((f) => f.label === label)!
const income = fiscal('Annual regular income')
const allotment = fiscal('National Tax Allotment')
const localRevenue = fiscal('Locally sourced revenue')
const spending = fiscal('Total operating expenditure')
const auditedRevenue = fiscal('Audited revenue')
const auditedExpenses = fiscal('Audited expenses')
const allotmentShare = percent(Number(allotment.amount_php), Number(income.amount_php))
const otherIncome = String(Number(income.amount_php) - Number(allotment.amount_php))
const millions = (s: string) => `${fmtPhpShort(s).replace(/M$/, '')} million`

/* ---------- Projects ---------- */

const projectTitle = new Map(projectTitles.map((t) => [t.dpwh_contract_id, t.plain_title]))
const STATUS_NAMES: Record<string, string> = { 'On-Going': 'Ongoing', 'For Procurement': 'For procurement' }
const statusOf = (p: DpwhProject) => STATUS_NAMES[p.status_in_snapshot] ?? p.status_in_snapshot
const STATUSES = ['Ongoing', 'For procurement', 'Completed']
const projects = [...dpwhProjects].sort((a, b) =>
  STATUSES.indexOf(statusOf(a)) - STATUSES.indexOf(statusOf(b))
  || b.infrastructure_year - a.infrastructure_year
  || (b.physical_progress_pct ?? 0) - (a.physical_progress_pct ?? 0))

const AMOUNT_NOTES: [keyof Program, string][] = [
  ['grant_per_semester_php', 'per student, per semester'], ['planned_amount_php', 'planned'], ['appropriated_amount_php', 'set aside'], ['proposed_amount_php', 'proposed'],
]

/* ---------- Contracts ---------- */

const CATEGORY_NAMES: Record<string, string> = { 'Other construction': 'Construction', 'Other repair': 'Repairs' }
const awards = [...procurementAwards].sort((a, b) => b.awarded_on.localeCompare(a.awarded_on)).map((a) => ({
  ...a,
  name: a.title === a.title.toUpperCase() ? listingCase(a.title) : a.title,
  supplier: a.supplier_as_listed ? listingCase(a.supplier_as_listed) : NOT_LISTED,
  category: CATEGORY_NAMES[a.classification_as_listed] ?? a.classification_as_listed,
}))
type Award = (typeof awards)[number]
/** Added up in centavos, so the total stays exact. */
const sum = (rows: Award[]) => (rows.reduce((n, a) => n + Math.round(Number(a.award_amount_php) * 100), 0) / 100).toFixed(2)
const CATEGORIES = [...new Set(awards.map((a) => a.category))]
  .sort((a, b) => Number(sum(awards.filter((x) => x.category === b))) - Number(sum(awards.filter((x) => x.category === a))))
const AWARD_YEARS = [...new Set(awards.map((a) => yearOf(a.awarded_on)))]
const FIRST_AWARDS = 12
const LONG_MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthOf = (d: string) => LONG_MONTH.format(new Date(d + 'T00:00:00Z'))

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const awardFuse = new Fuse(awards, { keys: ['title', 'supplier_as_listed'], threshold: 0.3, ignoreLocation: true })
/** Every word must appear in the title or supplier; fall back to fuzzy matching for typos. */
function searchAwards(q: string): Award[] {
  const words = norm(q).split(' ').filter(Boolean)
  if (!words.length) return awards
  const exact = awards.filter((a) => words.every((w) => norm(`${a.title} ${a.supplier_as_listed ?? ''}`).includes(w)))
  if (exact.length) return exact
  const close = new Set(awardFuse.search(q).map((h) => h.item))
  return awards.filter((a) => close.has(a))
}

const lastAward = awards[0].awarded_on
const totalFor = (year: number) => procurementTotals.find((t) => t.year === year)!
const [total2025, total2026] = [totalFor(2025), totalFor(2026)]
const unlisted2025 = {
  count: total2025.award_notices - total2025.notices_with_details,
  amount: ((Math.round(Number(total2025.contract_amount_php) * 100) - Math.round(Number(total2025.details_amount_php) * 100)) / 100).toFixed(2),
}
const RESULTS: Record<string, string> = { Awarded: 'Awarded', Closed: 'Bidding closed', Cancelled: 'Cancelled', Failed: 'Bidding failed', Active: 'Still open when listed' }
const resultOf = (n: BidNotice) => (n.status_in_file ? RESULTS[n.status_in_file] ?? n.status_in_file : NOT_LISTED)

export default function Transparency() {
  const [params, setParams] = useSearchParams()
  const TABS: { id: Tab; label: string; figure: string; note: string }[] = [
    { id: 'budget', label: 'Budget', figure: fmtPhpShort(newest.amount_php), note: `General Fund for ${newest.fiscal_year}` },
    { id: 'projects', label: 'Projects', figure: String(projects.length), note: 'DPWH contracts in Lumban' },
    { id: 'awards', label: 'Contracts', figure: fmtPhpShort(sum(awards)), note: `${awards.length} municipal awards, ${AWARD_YEARS[AWARD_YEARS.length - 1]} to ${AWARD_YEARS[0]}` },
  ]
  const tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'budget'

  return (
    <Layout pageBg="#FFFFFF" footerTop="#0B3F8F">
      <PageHero
        crumb="Transparency" title="Where public money goes" tabsLabel="Section"
        lead="The town’s budget, national projects here, and what the municipality buys, with links to the sources."
        tabs={TABS.map((t) => ({
          ...t, selected: t.id === tab,
          pick: () => setParams(t.id === 'budget' ? {} : { tab: t.id }, { replace: true, preventScrollReset: true }),
        }))}
      />
      {tab === 'budget' ? <Budget /> : tab === 'projects' ? <Projects /> : <Contracts />}
      <section className="ask-band">
        <div>
          <p><strong>Need the full document?</strong>Most of these documents are not posted online. You can ask the town hall for a copy.</p>
          <a href={CONTACT_URL}>Contact the town hall</a>
        </div>
      </section>
    </Layout>
  )
}

function Budget() {
  return (
    <>
      <section aria-labelledby="fundTitle" className="sec">
        <div className="sec-inner figure-split">
          <div>
            <h2 id="fundTitle">The town’s General Fund grew {growth}% from {oldest.fiscal_year} to {newest.fiscal_year}</h2>
            <p>The General Fund pays for the everyday work of the municipal government. The council approved {pesos(newest.amount_php)} for {newest.fiscal_year}, up from {pesos(oldest.amount_php)} for {oldest.fiscal_year}.</p>
            <p className="note">Taken from the titles of <ResolutionLink item={newest} long /> and <ResolutionLink item={oldest} long />. The full budget documents are not posted online.</p>
            <p className="note">The 2025 budget is not in the council’s <a href={newest.source_url}>online list</a>, which skips Resolutions 135 to 143 of 2024. You can ask the town hall for it.</p>
          </div>
          <ul className="bars" aria-label="General Fund budget by year">
            {fundYears.map((year) => {
              const item = generalFund.find((b) => b.fiscal_year === year)
              return (
                <li key={year}>
                  <span className="bar-label"><strong>{year}</strong>{item ? <b>{pesos(item.amount_php)}</b> : <span>Not in the council’s online list</span>}</span>
                  <span aria-hidden="true" className={item ? 'bar' : 'bar bar-empty'} style={item ? { width: `${(Number(item.amount_php) / fundPeak) * 100}%` } : undefined} />
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="otherTitle" className="sec sec-mist">
        <div className="sec-inner">
          <div className="sec-title">
            <h2 id="otherTitle">Other budgets the council approved</h2>
            <p>These can overlap with the General Fund and with each other, so do not add them together.</p>
          </div>
          <table className="figures">
            <thead><tr><th scope="col" style={{ width: '46%' }}>What it is for</th><th scope="col" style={{ width: '26%' }}>Approved in</th><th scope="col" style={{ width: '10%' }}>Year</th><th scope="col" style={{ width: '18%' }}>Amount</th></tr></thead>
            <tbody>
              {otherBudgets.map((b) => (
                <tr key={b.fiscal_year + b.label}>
                  <th scope="row">{BUDGET_NAMES[b.label] ?? b.label}</th>
                  <td className="wide"><ResolutionLink item={b} /></td>
                  <td>{b.fiscal_year}</td>
                  <td>{fmtPhp(b.amount_php)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="incomeTitle" className="sec">
        <div className="sec-inner">
          <div className="sec-title">
            <h2 id="incomeTitle">Most of the {income.fiscal_year} income came from national taxes</h2>
            <p>Lumban reported {pesos(income.amount_php)} in regular income for {income.fiscal_year}. About ₱{allotmentShare} of every ₱100 was its National Tax Allotment.</p>
          </div>
          <div className="share">
            <div aria-hidden="true"><span style={{ flexGrow: allotmentShare }} /><span style={{ flexGrow: 100 - allotmentShare }} /></div>
            <p><span><strong>National Tax Allotment</strong>{pesos(allotment.amount_php)}, about {allotmentShare}%</span><span><strong>Other regular income</strong>{pesos(otherIncome)}, about {100 - allotmentShare}%</span></p>
          </div>
          <div className="stats">
            <p><strong>{millions(localRevenue.amount_php)}</strong>Raised locally in {localRevenue.fiscal_year}</p>
            <p><strong>{millions(spending.amount_php)}</strong>Spent on operations in {spending.fiscal_year}</p>
            <p className="note">These two come from a different statement than the bar above, so they will not match it exactly. These are BLGF reports as published by <a href={income.source_url}>TalaanPH</a>.</p>
          </div>
          <div className="stats">
            <p><strong>{millions(auditedRevenue.amount_php)}</strong>Total revenue in {auditedRevenue.fiscal_year}</p>
            <p><strong>{millions(auditedExpenses.amount_php)}</strong>Total expenses in {auditedExpenses.fiscal_year}</p>
            <p className="note">These are what the town actually earned and spent, not its approved budget. They are Commission on Audit figures as published by <a href={auditedRevenue.source_url}>BetterGov.ph</a>, and are counted differently from the 2024 figures above.</p>
          </div>
        </div>
      </section>
    </>
  )
}

function Projects() {
  const [status, setStatus] = useState('')
  const shown = projects.filter((p) => !status || statusOf(p) === status)
  return (
    <>
      <section aria-labelledby="projectsTitle" className="sec">
        <div className="sec-inner">
          <div className="sec-title">
            <h2 id="projectsTitle">National projects in Lumban</h2>
            <p>These are DPWH contracts, paid for by the national government, as listed on {fmtDate(projects[0].snapshot_retrieved_on)}.</p>
          </div>
          <Chips label="Project status" value={status} onPick={setStatus}
            options={['', ...STATUSES].map((s) => ({ value: s, label: `${s || 'All'} ${projects.filter((p) => !s || statusOf(p) === s).length}` }))} />
          <div className="projects">{shown.map((p) => <Project key={p.dpwh_contract_id} project={p} />)}</div>
          <p className="note">Status and progress are shown as DPWH lists them, so a project can read 100% and still be marked ongoing. Source: <a href="https://transparency.dpwh.gov.ph">DPWH</a>, from the copy cleaned by <a href={LTP_URL}>Love the Philippines</a> (CC BY 4.0).</p>
        </div>
      </section>

      <section aria-labelledby="programsTitle" className="sec sec-mist">
        <div className="sec-inner side-split">
          <div className="sec-title">
            <h2 id="programsTitle">Programs and funding to watch</h2>
            <p>Planned, set aside and proposed amounts are not the same as money already spent.</p>
          </div>
          <ul className="programs">
            {programs.map((g) => {
              const [key, note] = AMOUNT_NOTES.find(([k]) => g[k]) ?? []
              return (
                <li key={g.title}>
                  <div>
                    <h3>{g.plain_title}</h3>
                    <p>{g.plain_summary} <a href={g.source_url} aria-label={`Source for ${g.plain_title}`}>Source</a>{g.service_url ? <> · <a href={g.service_url}>How to apply</a></> : null}</p>
                  </div>
                  {key ? <p><strong>{pesos(g[key] as string)}</strong>{note}</p> : <p>No amount listed</p>}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}

function Project({ project: p }: { project: DpwhProject }) {
  const status = statusOf(p)
  const bidding = status === 'For procurement'
  const progress = p.physical_progress_pct
  const award = p.official_award
  return (
    <article>
      <div>
        <h3><a href={p.source_url} title={p.title}>{projectTitle.get(p.dpwh_contract_id) ?? listingCase(p.title)}</a></h3>
        <p>{p.contractor ? listingCase(p.contractor.replace(/\s*\(\d+\)/g, '')) : 'No contractor listed'} · {p.infrastructure_year} · {p.dpwh_contract_id}</p>
        {award ? <p>A <a href={award.source_url}>DPWH award notice</a> names {listingCase(award.contractor)} on {fmtDate(award.awarded_on)}, for {fmtPhp(award.awarded_contract_price_php)}.</p> : null}
      </div>
      <div>
        <p><strong>{status}</strong><span>{status === 'Completed' && p.actual_end_date ? `Finished ${fmtDate(p.actual_end_date)}` : progress == null ? 'Progress not listed' : `${progress}% built`}</span></p>
        <span aria-hidden="true" className="meter"><span style={{ width: `${progress ?? 0}%` }} /></span>
      </div>
      <p><strong>{pesos(bidding ? p.approved_budget_php : p.contract_cost_php)}</strong>{bidding ? 'Approved budget' : 'Contract cost'}</p>
    </article>
  )
}

function Contracts() {
  const [q, setQ] = useState('')
  const [year, setYear] = useState('')
  const [category, setCategory] = useState('')
  const [all, setAll] = useState(false)

  const found = useMemo(() => searchAwards(q).filter((a) => !year || yearOf(a.awarded_on) === year), [q, year])
  const totals = CATEGORIES.map((name) => {
    const rows = found.filter((a) => a.category === name)
    return { name, count: rows.length, total: sum(rows) }
  })
  const peak = Math.max(1, ...totals.map((t) => Number(t.total)))
  const matches = found.filter((a) => !category || a.category === category)
  const rows = all ? matches : matches.slice(0, FIRST_AWARDS)

  return (
    <>
      <section aria-labelledby="awardsTitle" className="sec">
        <div className="sec-inner figure-split">
          <div>
            <h2 id="awardsTitle">What the municipality has bought and built</h2>
            <p>From {monthOf(awards[awards.length - 1].awarded_on)} to {monthOf(awards[0].awarded_on)}, we found {awards.length} contracts worth {fmtPhp(sum(awards))}. Pick a category to see only those contracts.</p>
          </div>
          <div className="bars bars-pick" role="group" aria-label="Contracts by category">
            {totals.map((t) => (
              <button key={t.name} type="button" aria-pressed={category === t.name} onClick={() => setCategory(category === t.name ? '' : t.name)}>
                <span className="bar-label"><span><strong>{t.name}</strong> {plural(t.count, 'award')}</span><b>{fmtPhp(t.total)}</b></span>
                <span aria-hidden="true" className={category && category !== t.name ? 'bar bar-quiet' : 'bar'} style={{ width: `${(Number(t.total) / peak) * 100}%` }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Contract list" className="sec sec-mist">
        <div className="sec-inner contract-list">
          <div className="contract-tools">
            <SearchField id="awardSearch" label="Search contracts and suppliers" value={q} onChange={setQ} placeholder="Try “medicines” or “canal”" />
            <Chips label="Year awarded" value={year} onPick={setYear} options={['', ...AWARD_YEARS].map((y) => ({ value: y, label: y || 'All years' }))} />
          </div>
          <p aria-live="polite">{matches.length ? <><strong>{plural(matches.length, 'contract')}{category ? ` for ${category.toLowerCase()}` : ''}</strong>{matches.some((a) => a.award_amount_php) ? ` worth ${fmtPhp(sum(matches))}` : ', with no amount listed'}</> : 'No contracts match. Try a shorter word or another year.'}</p>
          {rows.length ? (
            <table className="figures">
              <thead><tr><th scope="col" style={{ width: '40%' }}>What was bought</th><th scope="col" style={{ width: '30%' }}>Supplier</th><th scope="col" style={{ width: '14%' }}>Awarded</th><th scope="col" style={{ width: '16%' }}>Amount</th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.award_notice_no ?? a.source_url}>
                    <th scope="row"><a href={a.source_url}>{a.name}</a>{a.award_notice_no ? <small>Award notice {a.award_notice_no}</small> : null}</th>
                    <td className="wide">{a.supplier}</td>
                    <td>{fmtDate(a.awarded_on)}</td>
                    <td>{fmtPhp(a.award_amount_php)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {matches.length > rows.length ? <button type="button" className="line-btn" onClick={() => setAll(true)}>Show all {matches.length}</button> : null}
          <p className="note">An award is the contract amount, not proof of payment. This list ends in {monthOf(lastAward)}, so the totals are not everything the town has bought. Sources: <a href={PHILGEPS_URL}>PhilGEPS</a> quarterly files, where you can look up each award notice number, and the copy cleaned by <a href={LTP_URL}>Love the Philippines</a> (CC BY 4.0). That copy swaps the day and month on nine of these awards, so we use the PhilGEPS dates. Checked {fmtDate(awards[0].checked_on)}.</p>
        </div>
      </section>
      <NewerContracts />
    </>
  )
}

function NewerContracts() {
  const [all, setAll] = useState(false)
  const rows = all ? bidNotices : bidNotices.slice(0, FIRST_AWARDS)
  return (
    <section aria-labelledby="newerTitle" className="sec">
      <div className="sec-inner contract-list">
        <div className="sec-title">
          <h2 id="newerTitle">Contracts since {monthOf(lastAward)}</h2>
          <p>PhilGEPS counts {unlisted2025.count} more award notices for 2025, worth {fmtPhp(unlisted2025.amount)}, and {total2026.award_notices} for 2026 up to {fmtDate(total2026.data_as_of)}, worth {fmtPhp(total2026.contract_amount_php)}. Its public files do not say who won them or for how much.</p>
          <p>These are the {bidNotices.length} bid notices the municipality posted from {monthOf(bidNotices[bidNotices.length - 1].posted_on)} to {monthOf(bidNotices[0].posted_on)}. The amount is the most it planned to pay, not the contract price, and a cancelled job may appear again.</p>
        </div>
        <table className="figures">
          <thead><tr><th scope="col" style={{ width: '46%' }}>What it planned to buy</th><th scope="col" style={{ width: '20%' }}>Result</th><th scope="col" style={{ width: '14%' }}>Posted</th><th scope="col" style={{ width: '20%' }}>Approved budget</th></tr></thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.posted_on + n.title}>
                <th scope="row">{n.title === n.title.toUpperCase() ? listingCase(n.title) : n.title}{n.bid_notice_no ? <small>Bid notice {n.bid_notice_no}</small> : null}</th>
                <td className="wide">{resultOf(n)}</td>
                <td>{fmtDate(n.posted_on)}</td>
                <td>{fmtPhp(n.approved_budget_php)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {bidNotices.length > rows.length ? <button type="button" className="line-btn" onClick={() => setAll(true)}>Show all {bidNotices.length}</button> : null}
        <p className="note">Results are as listed in the PhilGEPS file for that quarter, and may have changed since. The file for October to December 2025 gives no results. Sources: <a href={PHILGEPS_URL}>PhilGEPS quarterly files</a> and its <a href={total2026.source_url}>yearly totals by agency</a>, checked {fmtDate(total2026.checked_on)}.</p>
      </div>
    </section>
  )
}

function Chips({ label, options, value, onPick }: { label: string; options: { value: string; label: string }[]; value: string; onPick: (value: string) => void }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onPick(o.value)}>{o.label}</button>)}
    </div>
  )
}
