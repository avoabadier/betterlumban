/**
 * English and Filipino. The Filipino site is the same site under /fil, so the address says which
 * language to show and nothing is stored in the browser.
 *
 * English text stays in the code, wrapped in t(). Its Filipino wording is in data/filipino.json,
 * looked up by the English text; anything missing there shows in English. `npm run check:filipino`
 * lists what is missing. The words load before the first page does, so t() also works at the top of
 * a file, except in the few files that main.tsx imports directly (Shell.tsx, routes.ts, motion.ts).
 *
 * Text that comes from official documents (record titles, Charter service names, offices,
 * committees, contracts) is not translated, so it matches the document.
 */
export type Lang = 'en' | 'fil'
type Values = Record<string, string | number>

const PREFIX = '/fil'
const isFilipino = (path: string) => /^\/fil(?=[/?#]|$)/.test(path)

export const lang: Lang = typeof location !== 'undefined' && isFilipino(location.pathname) ? 'fil' : 'en'
export const basename = lang === 'fil' ? PREFIX : '/'
/** Marks text left in English on a Filipino page, so screen readers pronounce it as English. */
export const ENGLISH = lang === 'fil' ? 'en' : undefined

let words: Record<string, string> = {}

/** Readers of the English site never download the Filipino wording. */
export async function loadWords() {
  if (lang === 'fil') words = Object.assign({}, ...Object.values((await import('../../data/filipino.json', { with: { type: 'json' } })).default))
}

export const fill = (text: string, values: Values) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all))

/** The text in the language of the page, with {name} replaced from `values`. */
export function t(text: string, values?: Values): string {
  const found = words[text] ?? text
  return values ? fill(found, values) : found
}

/** Address of a page of this site in the given language: "/services" -> "/fil/services". */
export const pathIn = (to: Lang, path: string) => (to === 'fil' ? PREFIX + path.replace(/^\/(?=[?#]|$)/, '') : path)
export const to = (path: string) => pathIn(lang, path)

/** A link's path inside this language's site, or null when it leads to another site or language. */
export function localPath(href: string): string | null {
  if (!href.startsWith('/') || href.startsWith('//') || isFilipino(href) !== (lang === 'fil')) return null
  return lang === 'fil' ? href.slice(PREFIX.length).replace(/^(?!\/)/, '/') : href
}
