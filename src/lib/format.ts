import { lang, t } from './i18n.ts'

/** Shown wherever a value readers expect is missing (brief: "Use Not listed"). */
export const NOT_LISTED = t('Not listed')

const MONTHS = (lang === 'fil' ? 'Ene Peb Mar Abr May Hun Hul Ago Set Okt Nob Dis' : 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')
const LONG_MONTH = new Intl.DateTimeFormat(lang === 'fil' ? 'fil-PH' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
/** "2026-08-24" -> "August 2026". */
export const fmtMonth = (s: string) => LONG_MONTH.format(new Date(s.slice(0, 10) + 'T00:00:00Z'))

/** "2026-08-24" or "2024-02-01 00:00:00.0000000" -> "Aug 24, 2026". Unparseable text is returned as is. */
export function fmtDate(s: string | null | undefined): string {
  if (!s) return NOT_LISTED
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (!m) return s
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`
}

export const yearOf = (s: string | null | undefined) => (s ? s.slice(0, 4) : '')

/**
 * Peso amounts arrive as strings ("167223989.00", "170570312"). Keep the
 * precision exactly as supplied: add separators, never round or pad.
 */
export function fmtPhp(s: string | null | undefined): string {
  if (s == null || s === '') return NOT_LISTED
  const [whole, frac] = s.split('.')
  const sep = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return '₱' + sep + (frac !== undefined ? '.' + frac : '')
}

/** Short form for tight cards: ₱167.2M. Use only next to the full figure or where precision is not the point. */
export function fmtPhpShort(s: string | null | undefined): string {
  if (!s) return NOT_LISTED
  const n = Number(s)
  if (n >= 1e9) return '₱' + (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B'
  if (n >= 1e6) return '₱' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
  return fmtPhp(s)
}

/** Digits only, for tel: links. Phone numbers stay strings everywhere else. */
export const telHref = (n: string) => 'tel:' + n.replace(/[^\d+]/g, '')

/** "BELEN BAUTISTA RAGA" -> "Belen Bautista Raga"; keeps "JR." as "Jr." and initials. */
export function nameCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/(^|[\s\-.(])([a-zñ])/g, (_m, p: string, c: string) => p + c.toUpperCase())
    .replace(/\bIi\b/g, 'II')
    .replace(/\bIii\b/g, 'III')
}

/** "3 records"; Filipino has no plural form, so it is "3 na tala". */
export const plural = (n: number, one: string, many = one + 's') =>
  lang === 'fil' ? `${n.toLocaleString('en-US')} na ${t(one)}` : `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** "Resolution" before "RESOLUTION NO. 170" repeats itself; drop the type when the number already names it. */
export const typeLabel = (type: string, number: string) =>
  new RegExp(type, 'i').test(number) ? '' : type.charAt(0).toUpperCase() + type.slice(1)

const KEEP_CAPS = /^(JTC|DMLC|GEMTECH|JEM|VNR|ECY|CCTV|MDRRMO|TESDA|PR1ME|A3|II|III|IV|IT|NC|FMR|([A-Z]\.)+)$/

/** Company and contract names listed in capitals: "J.B. ALARCON ENTERPRISES" -> "J.B. Alarcon Enterprises". */
export function listingCase(s: string): string {
  return s.replace(/[\p{L}\d.']+/gu, (w, at: number) => {
    if (KEEP_CAPS.test(w)) return w
    const low = w.toLowerCase()
    if (at > 0 && /^(and|of|for|the|to|in|y)$/.test(low)) return low
    return low.charAt(0).toUpperCase() + low.slice(1)
  })
}
