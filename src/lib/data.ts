/**
 * Small datasets used across the site, imported from /data/*.json at build time so everything
 * works with no server. The larger ones have a file each (charter.ts, news.ts, legislation.ts,
 * spending.ts), so a page downloads only the data it shows.
 *
 * Historical coverage starts 2024-01-01. Each record carries the date its own source was checked.
 */
import barangaysJson from '../../data/barangays.json'
import contactsJson from '../../data/contacts.json'
import officialsJson from '../../data/officials.json'

/** When the municipal website (officials, contacts, ordinances and news) was last compared with this data. */
export const MUNICIPAL_CHECKED_ON = '2026-12-22'

export type Barangay = {
  name: string; psgc: string; urban_rural: 'Urban' | 'Rural' | string; population: number
  census_year: number; source_url: string; checked_on: string
  /** From the municipal website, which spells and orders the names itself. */
  captain_as_listed?: string; captain_source_url?: string; captain_checked_on?: string
}
export type Contact = {
  office: string; phones: string[]; email?: string; address?: string; hours?: string; social_url?: string
  kind?: string; note?: string; source_url: string; checked_on: string; verification: string
}
export type Official = { name: string; role: string; details_as_listed: string[]; source_url: string; checked_on: string }

export const barangays = barangaysJson as Barangay[]
export const contacts = contactsJson as Contact[]
export const officials = officialsJson as Official[]

/* ---------- Contacts ---------- */

/** The general municipal line (has address, hours, email and the official Facebook page). */
export const townHall = contacts.find((c) => !c.kind) ?? contacts[0]
export const hotlines = contacts.filter((c) => c.kind === 'hotline')
/** Offices that publish their own numbers. */
export const offices = contacts.filter((c) => c.kind === 'office')
export const treasurer = offices.find((c) => /Treasurer/.test(c.office))

/* ---------- Barangays ---------- */

export const totalPopulation = barangays.reduce((n, b) => n + b.population, 0)
export const censusYear = barangays[0]?.census_year
export const urbanCount = barangays.filter((b) => b.urban_rural === 'Urban').length
export const ruralCount = barangays.filter((b) => b.urban_rural === 'Rural').length
