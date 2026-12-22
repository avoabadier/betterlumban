import legislationJson from '../../data/legislation.json' with { type: 'json' }
import plainTitles from '../../data/plain-titles.json' with { type: 'json' }
import recordNotes from '../../data/record-notes.json' with { type: 'json' }
import { nameCase } from './format.ts'
import { t } from './i18n.ts'

export type Legislation = {
  municipal_record_id: number; type: string; number: string; title: string; approved_on: string | null
  authors: string[]; coauthors: string[]; tags_as_listed: string; document_url: string | null
  request_copy_url: string | null; source_url: string; checked_on: string
}

const plain = new Map(plainTitles.map((p) => [p.municipal_record_id, p.plain_title]))

/** Records whose listed date does not fit the numbers around them, with the likely date and why. */
const notes = new Map(recordNotes.map((n) => [n.municipal_record_id, n]))
export const noteFor = (r: Legislation) => notes.get(r.municipal_record_id)
/** The date used for sorting and grouping: the likely one when the listed date looks wrong. */
export const dateOf = (r: Legislation) => noteFor(r)?.likely_approved_on ?? r.approved_on

/** Some catalog entries mix in Cyrillic letters that look like Latin ones, which breaks search. */
const LOOKALIKES: Record<string, string> = {
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', У: 'Y', Х: 'X', І: 'I', Д: 'D',
  а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i',
}
const latin = (s: string) => s.replace(/[\u0400-\u04ff]/g, (c) => LOOKALIKES[c] ?? c)

/** A 2023 resolution that the catalog dates 2026: outside the years covered here. */
const OUT_OF_RANGE = new Set([1567])

/**
 * The catalog lists some records twice. Entries with the same type, number and date become one:
 * the copy with a document or a short title is kept, and the other ids still lead to it.
 */
const mergedInto = new Map<number, Legislation>()
function mergeRepeats(all: Legislation[]): Legislation[] {
  const groups = new Map<string, Legislation[]>()
  for (const r of all) {
    const key = [r.type, r.number.toUpperCase().replace(/[^A-Z0-9]/g, ''), r.approved_on].join('|')
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  const rank = (r: Legislation) => Number(!!r.document_url) * 2 + Number(plain.has(r.municipal_record_id))
  return [...groups.values()].map((group) => {
    const [kept, ...repeats] = [...group].sort((a, b) => rank(b) - rank(a) || a.municipal_record_id - b.municipal_record_id)
    for (const r of repeats) mergedInto.set(r.municipal_record_id, kept)
    return kept
  })
}

/** Newest first by approval date, then by record id. */
export const records = mergeRepeats((legislationJson as Legislation[])
  .filter((r) => !OUT_OF_RANGE.has(r.municipal_record_id))
  .map((r) => ({ ...r, title: latin(r.title), number: latin(r.number) })))
  .sort((a, b) => (dateOf(b) ?? '').localeCompare(dateOf(a) ?? '') || b.municipal_record_id - a.municipal_record_id)
export const repeatsMerged = mergedInto.size

export const recordById = (id: number) => mergedInto.get(id) ?? records.find((r) => r.municipal_record_id === id)

export const kindOf = (r: Legislation) => t(r.type.charAt(0).toUpperCase() + r.type.slice(1))
export const shortNumber = (r: Legislation) => /\d+(-[A-Z])?/.exec(r.number)?.[0] ?? ''

/** Authors, then co-authors, without the "HON." the source puts before each name. */
export const authorKey = (name: string) => name.replace(/^HON\.\s*/i, '').trim()
export const authorName = (name: string) => nameCase(authorKey(name)).replace(/,\s*Jr\./, ' Jr.')

/* ---------- Titles ---------- */

const PROPER = new Map(`Lumban Laguna Lumbeño Lumbeños Burdang Caliraya Pagsanjan Rizal Mabini Santa Cruz Sta Sto Niño
  Philippines Philippine Pilipinas Republic President Senator Governor Congress Manila Lalawigan
  January February March April May June July August September October November December
  Enero Pebrero Marso Abril Mayo Hunyo Hulyo Agosto Setyembre Oktubre Nobyembre Disyembre
  Belen Bautista Raga Ireneo Rivera Baldovino Modesto Bagayan Abadier Mark Anthony Legaspi Lagrosa Geronimo Paraiso Samonte
  Rodolfo Ferrer Castillo Benson Valle Cristine Pacoma Landayan Reden Rosales Katelyn Ubatay Ramir Abad Luanne Manambit Cabagay
  Rolando Bagong Silang Balimbingan Balubad Concepcion Lewin Maracta Maytalang Primera Parang Pulo Salac Segunda Wawa
  Sangguniang Bayan Kabataan Barangay Municipal Municipality Province Department San Sebastian Marcos Ferdinand`
  .split(/\s+/).map((w) => [w.toLowerCase(), w]))
const ACRONYMS = new Set(`SK DSWD DPWH DOH LGU AICS FY LDC GAD DILG MOA MOU PNP BFP NIA DTI TESDA AIP LDRRMF LDRRM MDRRMO RHU LEEO
  PWD HIV AIDS STI II III IV PRC DA BIR SB LNB PHP NHA CHED DENR LLDA DOLE CBMS CCTV RA PCSO PAGCOR BLGF PSA NTA IRA`.split(/\s+/))
const OPENING = /^(an?|this|isang)?\s*(resolution|ordinance|kapasiyahang?|kautusang bayan|kautusan|resolusyong?)\s*(na )?((cordially|humbly|respectfully|magalang na|taos-pusong)\s*,?\s*)?/i
const HONORIFIC = /\b((?:hon|kgg|kag|kap|mr|mrs|ms|dr|engr|atty|gov|sen|rep|prof|congressman)\.? )((?:[\p{L}.]+ ?){1,5})/giu
const SMALL_WORD = /^(na|ng|sa|at|and|of|to|for|as|the|bilang|upang|para|ang|with|from|in|on|who|edl|ay|is)$/i
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Capitals to sentence case, without "A RESOLUTION" in front. Only used until a short title is written. */
function tidyTitle(title: string): string {
  const text = title.replace(/\s+/g, ' ').trim()
  const cased = (text.replace(OPENING, '') || text)
    .replace(/\p{L}+/gu, (w) => (ACRONYMS.has(w) ? w : PROPER.get(w.toLowerCase()) ?? w.toLowerCase()))
    .replace(HONORIFIC, (_m, title: string, rest: string) => {
      const words = rest.split(' ')
      const end = words.findIndex((w) => SMALL_WORD.test(w))
      return cap(title) + words.map((w, i) => (end === -1 || i < end ? cap(w) : w)).join(' ')
    })
    .replace(/\b([a-z])\.(?= \p{L})/gu, (_m, c: string) => c.toUpperCase() + '.')
    .replace(/(?<=\b[A-Z]\. )\p{Ll}/gu, (c) => c.toUpperCase())
    .replace(/\b(jr|sr)\b/g, cap)
  return cap(cased)
}

/** The short title written for this site (data/plain-titles.json), or the official one in sentence case. */
export function titleOf(r: Legislation): string {
  let title = titles.get(r)
  if (title === undefined) titles.set(r, title = t(plainTitle(r) ?? tidyTitle(r.title)))
  return title
}
const titles = new Map<Legislation, string>()

/** The short title written for this site, in English, or undefined when there is none yet. */
export const plainTitle = (r: Legislation) => plain.get(r.municipal_record_id)
/** Language of the official title, for screen readers. */
export const officialLang = (r: Legislation) => (/\b(ng|sa|mga|ang)\b/i.test(r.title) ? 'fil' : 'en')
/** Language of titleOf(r): undefined means the language of the page. */
export const titleLang = (r: Legislation) => (plainTitle(r) ? undefined : officialLang(r))

/* ---------- Topics ---------- */

const TOPICS: Record<string, string> = {
  'MEMORANDUM OF AGREEMENT': 'Agreements', REQUEST: 'Requests', CONSTRUCTION: 'Construction', HEALTH: 'Health',
  PAGKILALA: 'Recognition', AGRICULTURE: 'Agriculture', TOURISM: 'Tourism', 'PUBLIC MARKET': 'Public market',
  'LAND USE': 'Land use', 'ANTI-DRUG': 'Anti-drug',
}
export const OTHER = 'Other'
const MONEY = 'Budget and funds'

/** Plain name, in English, for the first tag the municipal catalog gives a record; '' when it has none. */
export function topicOf(r: Legislation): string {
  const tags = r.tags_as_listed
  if (!tags) return ''
  const known = TOPICS[tags.split(',')[0].trim()]
  if (known) return known
  return /FUND|BUDGET|INVESTMENT PLAN/.test(tags) ? MONEY : OTHER
}
