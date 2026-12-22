import type { Official } from './data'
import { nameCase } from './format'

/** Surnames of more than one word, which cannot be told apart from a middle name. */
const LONG_SURNAMES = ['Del Valle']

/** "GERONIMO PARAISO SAMONTE JR." -> { given: "Geronimo Paraiso", surname: "Samonte Jr." } */
export function splitName(name: string): { given: string; surname: string } {
  const full = nameCase(name).replace(/,\s*Jr\./, ' Jr.')
  const long = LONG_SURNAMES.find((s) => full.endsWith(' ' + s))
  if (long) return { given: full.slice(0, -long.length - 1), surname: long }
  const parts = full.split(/\s+/)
  const n = /^(Jr\.?|Sr\.?|II|III)$/.test(parts[parts.length - 1]) ? 2 : 1
  return { given: parts.slice(0, -n).join(' '), surname: parts.slice(-n).join(' ') }
}

export const isExecutive = (o: Official) => /^Municipal (Vice )?Mayor$/.test(o.role)
export const isCouncilor = (o: Official) => o.role === 'Municipal Councilor'
export const isElected = (o: Official) => !/secretary/i.test(o.role)

export function initials(name: string): string {
  const { given, surname } = splitName(name)
  return (given[0] + surname[0]).toUpperCase()
}

/** The source lists committees in one string: split it, and fix its spelling slips. */
export function committees(o: Official): string[] {
  return o.details_as_listed.join('; ')
    .replace(/\bsnd\b/g, 'and').replace('Culture. Arts', 'Culture, Arts')
    .split(/[;\s]*\bCommittee on\s+/)
    .map((s) => s.replace(/[;\s]+$/, '').replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
}
