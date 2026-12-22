/**
 * Small datasets used across the site, imported from /data/*.json at build time so everything
 * works with no server. The larger ones have a file each (charter.ts, news.ts, legislation.ts,
 * spending.ts), so a page downloads only the data it shows.
 *
 * Snapshot checked 2026-12-02. Historical coverage starts 2024-01-01.
 */
import barangaysJson from '../../data/barangays.json'
import contactsJson from '../../data/contacts.json'
import officialsJson from '../../data/officials.json'

export const SNAPSHOT_CHECKED_ON = '2026-12-02'

export type Barangay = {
  name: string; psgc: string; urban_rural: 'Urban' | 'Rural' | string; population: number
  census_year: number; source_url: string; checked_on: string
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
export const townHall = contacts.find((c) => c.kind !== 'hotline') ?? contacts[0]
export const hotlines = contacts.filter((c) => c.kind === 'hotline')

/* ---------- Barangays ---------- */

export const totalPopulation = barangays.reduce((n, b) => n + b.population, 0)
export const censusYear = barangays[0]?.census_year
export const urbanCount = barangays.filter((b) => b.urban_rural === 'Urban').length
export const ruralCount = barangays.filter((b) => b.urban_rural === 'Rural').length
