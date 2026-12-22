/** The Citizen's Charter and the step-by-step guides written from it (checked 2026-12-22). */
import charterServicesJson from '../../data/charter-services.json'
import citizensCharterJson from '../../data/citizens-charter.json'
import guidesJson from '../../data/service-guides.json'
import { slug } from './format'

export type CharterService = {
  index_number: number; title: string; office: string | null; section_as_listed: string | null
  listed_pdf_page: number; source_url: string;
  /** Everyday words for the service that its Charter title does not use, such as "cedula". */
  search_words?: string[]; index_source_url: string; checked_on: string
}
export type CitizensCharter = { title: string; contact_as_listed: string; document_url: string; source_url: string; checked_on: string }
export type GuideRequirement = { item: string; where_to_get?: string; when?: string }
export type GuideFeeComponent = { label: string; amount_php: string }
export type ServiceGuide = {
  charter_index_number: number; slug: string; title: string; category: string; office: string
  eligibility: string; requirements: GuideRequirement[]
  fees: { kind: 'fixed' | 'free' | 'assessed' | 'listed_components' | 'not_fully_listed' | string; label: string; amount_php?: string; components?: GuideFeeComponent[] }
  processing_time: { minutes_as_listed?: number; note?: string }
  steps: string[]; source_edition: string; source_pages: number[]; source_url: string; checked_on: string
}

export const charterServices = charterServicesJson as CharterService[]
export const charter = (citizensCharterJson as CitizensCharter[])[0]
export const serviceGuides = guidesJson as ServiceGuide[]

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
