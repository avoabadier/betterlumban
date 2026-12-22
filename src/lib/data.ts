/**
 * Every dataset BetterLumban shows, imported from /data/*.json at build time.
 * Vite bundles the JSON into the site, so search and filters keep working in
 * an exported static build with no server or network call.
 *
 * Snapshot checked 2026-12-02; service guides and the news archive checked
 * 2026-12-03. Historical coverage starts 2024-01-01.
 */
import barangaysJson from '../../data/barangays.json'
import charterServicesJson from '../../data/charter-services.json'
import citizensCharterJson from '../../data/citizens-charter.json'
import contactsJson from '../../data/contacts.json'
import dpwhJson from '../../data/dpwh-projects.json'
import fiscalJson from '../../data/fiscal-reports.json'
import legislationJson from '../../data/legislation.json'
import budgetJson from '../../data/municipal-budget.json'
import officialsJson from '../../data/officials.json'
import procurementJson from '../../data/procurement-awards.json'
import programsJson from '../../data/programs-and-funding.json'
import guidesJson from '../../data/service-guides.json'
import newsJson from '../../data/news-updates.json'
import { slug } from './format'

export const SNAPSHOT_CHECKED_ON = '2026-12-02'
export const GUIDES_CHECKED_ON = '2026-12-03'
export const COVERAGE_FROM = '2024-01-01'

export type Barangay = {
  name: string; psgc: string; urban_rural: 'Urban' | 'Rural' | string; population: number
  census_year: number; source_url: string; checked_on: string
}
export type CharterService = {
  index_number: number; title: string; office: string | null; section_as_listed: string | null
  listed_pdf_page: number; source_url: string; index_source_url: string; checked_on: string
}
export type CitizensCharter = { title: string; contact_as_listed: string; document_url: string; source_url: string; checked_on: string }
export type Contact = {
  office: string; phones: string[]; email?: string; address?: string; hours?: string; social_url?: string
  kind?: string; note?: string; source_url: string; checked_on: string; verification: string
}
export type DpwhProject = {
  dpwh_contract_id: string; title: string; type_of_work: string | null; program: string | null
  source_of_funds: string | null; award_date: string | null; start_date: string | null
  target_end_date: string | null; actual_end_date: string | null; contractor: string | null
  source_url: string; infrastructure_year: number; status_in_snapshot: string
  physical_progress_pct: number | null; approved_budget_php: string | null; contract_cost_php: string | null
  amount_paid_php_as_reported: string | null; snapshot_url: string; mirror_record_url: string
  snapshot_retrieved_on: string; checked_on: string; note?: string
  official_award?: { awarded_on: string; awarded_contract_price_php: string; approved_budget_php: string; contractor: string; source_url: string }
}
export type FiscalReport = {
  fiscal_year: number; label: string; amount_php: string; reported_precision_php: number
  original_publication: string; source_publisher: string; verification: string
  official_catalog_url: string; source_url: string; checked_on: string
}
export type Legislation = {
  municipal_record_id: number; type: string; number: string; title: string; approved_on: string | null
  authors: string[]; coauthors: string[]; tags_as_listed: string; document_url: string | null
  request_copy_url: string | null; source_url: string; checked_on: string
}
export type BudgetItem = {
  fiscal_year: number; label: string; amount_php: string; evidence: string; number: string
  municipal_record_ids: number[]; approved_on_as_listed: string; notes?: string; source_url: string; checked_on: string
}
export type Official = { name: string; role: string; details_as_listed: string[]; source_url: string; checked_on: string }
export type ProcurementAward = {
  title: string; procuring_entity: string; awarded_on: string; award_amount_php: string
  classification_as_listed: string; supplier_as_listed: string | null; record_type: string
  source_url: string; source_publisher: string; checked_on: string
}
export type Program = {
  year: number; title: string; scope: string; evidence: string; municipal_record_id?: number
  document_number?: string; source_url: string; service_url?: string; checked_on: string
  plain_title: string; plain_summary: string
  grant_per_semester_php?: string; planned_amount_php?: string; appropriated_amount_php?: string; proposed_amount_php?: string
}

export type GuideRequirement = { item: string; where_to_get?: string; when?: string }
export type GuideFeeComponent = { label: string; amount_php: string }
export type ServiceGuide = {
  charter_index_number: number; slug: string; title: string; category: string; office: string
  eligibility: string; requirements: GuideRequirement[]
  fees: { kind: 'fixed' | 'free' | 'assessed' | 'listed_components' | 'not_fully_listed' | string; label: string; amount_php?: string; components?: GuideFeeComponent[] }
  processing_time: { minutes_as_listed?: number; note?: string }
  steps: string[]; source_edition: string; source_pages: number[]; source_url: string; checked_on: string
}
export type NewsUpdate = {
  municipal_news_id: number; headline: string; headline_as_listed: string; published_on: string
  source_publisher: string; source_url: string; checked_on: string
  display_headline?: string; summary?: string; category?: string; registration_deadline?: string
}

export const barangays = barangaysJson as Barangay[]
export const charterServices = charterServicesJson as CharterService[]
export const charter = (citizensCharterJson as CitizensCharter[])[0]
export const contacts = contactsJson as Contact[]
export const dpwhProjects = dpwhJson as DpwhProject[]
export const fiscalReports = fiscalJson as FiscalReport[]
export const legislation = legislationJson as Legislation[]
export const municipalBudget = budgetJson as BudgetItem[]
export const officials = officialsJson as Official[]
export const procurementAwards = procurementJson as ProcurementAward[]
export const programs = programsJson as Program[]
export const serviceGuides = guidesJson as ServiceGuide[]

/** Newest first by published_on, then by municipal_news_id (brief). */
export const news = [...(newsJson as NewsUpdate[])].sort((a, b) =>
  b.published_on.localeCompare(a.published_on) || b.municipal_news_id - a.municipal_news_id)

/* ---------- Contacts ---------- */

/** The general municipal line (has address, hours, email and the official Facebook page). */
export const townHall = contacts.find((c) => c.kind !== 'hotline') ?? contacts[0]
export const hotlines = contacts.filter((c) => c.kind === 'hotline')

/* ---------- Citizen's Charter ---------- */

export type Audience = 'resident' | 'internal' | 'feedback'
export type CharterSection = {
  id: string; num: number; name: string; audience: Audience; sectionAsListed: string | null
  items: CharterService[]; firstPage: number; lastPage: number; pages: string
}

function audienceOf(s: CharterService): Audience {
  if (!s.section_as_listed) return 'feedback'
  return s.section_as_listed === 'Internal Office' ? 'internal' : 'resident'
}

/**
 * The Charter lists services office by office. Each office becomes a section.
 * Resident-facing sections come first, then the ones the Charter lists under
 * "Internal Office", then the feedback and complaints mechanism.
 */
export const charterSections: CharterSection[] = (() => {
  const groups: { name: string; audience: Audience; listed: string | null; items: CharterService[] }[] = []
  for (const s of charterServices) {
    const name = s.office ?? 'Feedback and complaints'
    let g = groups.find((x) => x.name === name)
    if (!g) { g = { name, audience: audienceOf(s), listed: s.section_as_listed, items: [] }; groups.push(g) }
    g.items.push(s)
  }
  const rank: Record<Audience, number> = { resident: 0, internal: 1, feedback: 2 }
  return groups
    .map((g, i) => ({ g, i }))
    .sort((a, b) => rank[a.g.audience] - rank[b.g.audience] || a.i - b.i)
    .map(({ g }, i) => {
      const pages = g.items.map((s) => s.listed_pdf_page)
      const first = Math.min(...pages), last = Math.max(...pages)
      return {
        id: slug(g.name), num: i + 1, name: g.name, audience: g.audience, sectionAsListed: g.listed,
        items: g.items, firstPage: first, lastPage: last, pages: first === last ? String(first) : `${first}–${last}`,
      }
    })
})()

export const sectionOf = (s: CharterService) =>
  charterSections.find((g) => g.items.includes(s))!

export const serviceById = (id: number) => charterServices.find((s) => s.index_number === id)

/** The detailed guide for a Charter service, joined on charter_index_number = index_number. */
export const guideFor = (indexNumber: number) => serviceGuides.find((g) => g.charter_index_number === indexNumber)

/** Charter PDF opened at a page. */
export const charterPage = (page: number) => `${charter.document_url}#page=${page}`

/* ---------- Barangays ---------- */

export const totalPopulation = barangays.reduce((n, b) => n + b.population, 0)
export const censusYear = barangays[0]?.census_year
export const urbanCount = barangays.filter((b) => b.urban_rural === 'Urban').length
export const ruralCount = barangays.filter((b) => b.urban_rural === 'Rural').length
