import { useEffect, useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import { useLocation, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import PageHero from '../components/PageHero'
import SearchField from '../components/SearchField'
import { MUNICIPAL_CHECKED_ON } from '../lib/data'
import { fmtDate, plural, yearOf } from '../lib/format'
import { authorKey, authorName, dateOf, kindOf, noteFor, OTHER, recordById, records, repeatsMerged, shortNumber, titleOf, topicOf, type Legislation } from '../lib/legislation'
import { scrollToElement } from '../lib/motion'
import { officialPhoto, officialsCredit } from '../lib/photos'

const PAGE = 20
/** Longer titles are cut at three lines until the record is opened. */
const SHORT_TITLE = 125
const CONTACT_URL = 'https://www.lumbanlaguna.com/contact'

type Kind = 'all' | 'ordinance' | 'resolution'
const countOf = (kind: Kind) => (kind === 'all' ? records.length : records.filter((r) => r.type === kind).length)
const KINDS: { id: Kind; label: string; figure: string; note: string }[] = [
  { id: 'all', label: 'All records', figure: String(countOf('all')), note: 'Ordinances and resolutions together' },
  { id: 'ordinance', label: 'Ordinances', figure: String(countOf('ordinance')), note: 'Local laws everyone in Lumban follows' },
  { id: 'resolution', label: 'Resolutions', figure: String(countOf('resolution')), note: 'Decisions, requests and recognitions' },
]

const DAILY_LIFE = [
  { id: 2249, title: 'Burda at work', text: 'Employees of restaurants, hotels, banks and other businesses wear Burdang Lumban-inspired attire at least twice a week.' },
  { id: 2012, title: 'No gambling', text: 'All forms of gambling are banned in Lumban, with penalties for violators.' },
  { id: 2231, title: 'Plant a lumbang tree', text: 'Graduating senior high school students plant lumbang trees before they finish.' },
  { id: 1726, title: 'Smoking and vaping', text: 'Cigarettes and vapes cannot be used, sold or advertised in certain places.' },
].flatMap((law) => { const record = recordById(law.id); return record ? [{ ...law, record }] : [] })

const dates = records.map(dateOf).filter((d): d is string => !!d).sort()
const YEARS = [...new Set(dates.map(yearOf))].reverse()
const topicCounts = new Map<string, number>()
for (const r of records) topicCounts.set(topicOf(r), (topicCounts.get(topicOf(r)) ?? 0) + 1)
const TOPICS = [...topicCounts.keys()].filter(Boolean)
  .sort((a, b) => Number(a === OTHER) - Number(b === OTHER) || topicCounts.get(b)! - topicCounts.get(a)!)

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const haystack = new Map(records.map((r) => [r, norm([
  kindOf(r), r.number, titleOf(r), r.title, topicOf(r), ...r.authors, ...r.coauthors,
].join(' '))]))
const fuse = new Fuse(records, { keys: ['number', 'title', { name: 'plain', getFn: titleOf }], threshold: 0.3, ignoreLocation: true, minMatchCharLength: 2 })

/** Every word must appear in the record; fall back to fuzzy matching for typos. */
function search(q: string): Legislation[] {
  q = q.slice(0, 100)
  const words = norm(q).split(' ').filter(Boolean)
  if (!words.length) return records
  const exact = records.filter((r) => words.every((w) => haystack.get(r)!.includes(w)))
  if (exact.length) return exact
  const close = new Set(fuse.search(q).map((h) => h.item))
  return records.filter((r) => close.has(r))
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthOf = (r: Legislation) => {
  const date = dateOf(r)
  return date ? MONTH.format(new Date(date.slice(0, 10) + 'T00:00:00Z')) : 'No date listed'
}

function byMonth(rows: Legislation[]) {
  const groups: { month: string; rows: Legislation[] }[] = []
  for (const r of rows) {
    const month = monthOf(r)
    const last = groups[groups.length - 1]
    if (last?.month === month) last.rows.push(r)
    else groups.push({ month, rows: [r] })
  }
  return groups
}

type Option = { value: string; label: string; count: number }

/** Every visit starts fresh, also when a link leads from this page to this page with another search. */
export default function Ordinances() {
  const [params] = useSearchParams()
  const { key } = useLocation()
  return <Catalog key={key} linked={params.get('q') ?? ''} />
}

function Catalog({ linked }: { linked: string }) {
  const [q, setQ] = useState(linked)
  const [kind, setKind] = useState<Kind>('all')
  const [year, setYear] = useState('')
  const [topic, setTopic] = useState('')
  const [limit, setLimit] = useState(PAGE)
  // A link from another page that finds one record opens it.
  const [open, setOpen] = useState<number | null>(() => {
    const hits = linked ? search(linked) : []
    return hits.length === 1 ? hits[0].municipal_record_id : null
  })
  const [target, setTarget] = useState<number | null>(null)

  const found = useMemo(() => search(q).filter((r) => kind === 'all' || r.type === kind), [q, kind])
  const inYear = (r: Legislation, y: string) => !y || yearOf(dateOf(r)) === y
  const inTopic = (r: Legislation, t: string) => !t || topicOf(r) === t
  const matches = found.filter((r) => inYear(r, year) && inTopic(r, topic))
  const filtered = !!(q.trim() || year || topic)

  const years: Option[] = ['', ...YEARS].map((y) => ({ value: y, label: y || 'All years', count: found.filter((r) => inYear(r, y) && inTopic(r, topic)).length }))
  const topics: Option[] = ['', ...TOPICS].map((t) => ({ value: t, label: t || 'All topics', count: found.filter((r) => inYear(r, year) && inTopic(r, t)).length }))
    .filter((o) => o.count > 0 || o.value === topic || !o.value)

  const change = (apply: () => void) => { apply(); setLimit(PAGE) }
  const clear = () => change(() => { setQ(''); setYear(''); setTopic('') })
  const showLaw = (id: number) => { change(() => setKind('ordinance')); setOpen(id); setTarget(id) }

  useEffect(() => {
    if (target === null) return
    const t = setTimeout(() => {
      const row = document.getElementById(`record-${target}`)
      if (row) {
        row.querySelector('button')?.focus({ preventScroll: true })
        scrollToElement(row)
      }
      setTarget(null)
    }, 180)
    return () => clearTimeout(t)
  }, [target])

  return (
    <Layout pageBg="#FFFFFF" footerTop="#EEF4FD">
      <PageHero
        crumb="Ordinances" title="Ordinances and resolutions"
        lead={`What the Sangguniang Bayan has passed since ${YEARS[YEARS.length - 1]}, as listed on the municipal website, searchable in one place.`}
        aside={<SearchField id="legSearch" label="Search by topic, place, councilor or number" value={q} onChange={(value) => change(() => setQ(value))} placeholder="Try “Rizal Street” or “scholarship”" />}
        tabsLabel="Kind of record"
        tabs={KINDS.map((k) => ({ ...k, selected: kind === k.id, pick: () => change(() => setKind(k.id)) }))}
      />

      {kind === 'all' && !filtered ? (
        <section aria-labelledby="dailyTitle" className="sec">
          <div className="sec-inner daily">
            <h2 id="dailyTitle">Local laws that touch daily life</h2>
            <div className="grid-4">
              {DAILY_LIFE.map((law) => (
                <button key={law.id} type="button" onClick={() => showLaw(law.id)}>
                  <strong>{law.title}</strong>
                  <span>{law.text}</span>
                  <small>{kindOf(law.record)} {shortNumber(law.record)}, {fmtDate(dateOf(law.record))}</small>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label="Records" className="sec-mist">
        <div className="records">
          <div className="record-filters">
            <FilterList label="Year" options={years} value={year} onPick={(v) => change(() => setYear(v))} />
            <FilterList label="Topic" options={topics} value={topic} onPick={(v) => change(() => setTopic(v))} />
            <p className="fine">Topics come from the municipal catalog. {topicCounts.get('') ?? 0} records have none.</p>
          </div>
          <div className="record-selects">
            <FilterSelect id="legYear" label="Year" options={years} value={year} onPick={(v) => change(() => setYear(v))} />
            <FilterSelect id="legTopic" label="Topic" options={topics} value={topic} onPick={(v) => change(() => setTopic(v))} />
          </div>
          <div className="record-list">
            <div className="record-count">
              <p aria-live="polite"><strong>{plural(matches.length, kind === 'all' ? 'record' : kind)}</strong>{filtered ? ' found' : ', newest first'}</p>
              {filtered ? <button type="button" className="text-btn" onClick={clear}>Clear search and filters</button> : null}
            </div>
            {byMonth(matches.slice(0, limit)).map((g) => (
              <div key={g.month}>
                <h2>{g.month}</h2>
                {g.rows.map((r) => (
                  <Record key={r.municipal_record_id} record={r} open={open === r.municipal_record_id}
                    onToggle={() => setOpen((id) => (id === r.municipal_record_id ? null : r.municipal_record_id))} />
                ))}
              </div>
            ))}
            {matches.length === 0 ? <p className="record-none">Nothing matches that search. Try a shorter word, or the Filipino term, because some official titles are in Filipino.</p> : null}
            {matches.length > limit ? <button type="button" className="line-btn" onClick={() => setLimit((n) => n + PAGE)}>Show {Math.min(PAGE, matches.length - limit)} more</button> : null}
            <p className="fine">
              The short titles are ours, not legal text. Records without one show the official title.
              {repeatsMerged} repeated listings are combined.
              Covers {fmtDate(dates[0])} to {fmtDate(dates[dates.length - 1])}. Source: lumbanlaguna.com, checked {fmtDate(MUNICIPAL_CHECKED_ON)}.
              {officialsCredit ? ` Portraits: ${officialsCredit}.` : ''}
            </p>
          </div>
        </div>
      </section>
    </Layout>
  )
}

function Record({ record: r, open, onToggle }: { record: Legislation; open: boolean; onToggle: () => void }) {
  const id = `record-${r.municipal_record_id}`
  const title = titleOf(r)
  const topic = topicOf(r)
  const people = [...r.authors.map((name) => ({ name, role: 'Author' })), ...r.coauthors.map((name) => ({ name, role: 'Co-author' }))]
  const note = noteFor(r)
  const date = dateOf(r)
  const byline = people.length ? authorName(people[0].name) + (people.length > 1 ? ` and ${people.length - 1} more` : '') : ''
  return (
    <article className="record" id={id}>
      <button type="button" aria-expanded={open} aria-controls={`${id}-more`} onClick={onToggle}>
        <span className="record-no">{kindOf(r)} {shortNumber(r)}</span>
        <span className="record-text">
          <span className={open || title.length < SHORT_TITLE ? 'record-title' : 'record-title is-cut'}>{title}</span>
          <span className="record-meta">{[date && (note ? `Likely ${fmtDate(date)}` : fmtDate(date)), byline, topic !== OTHER && topic].filter(Boolean).join(' · ')}</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open ? (
        <div className="record-more" id={`${id}-more`}>
          <div><h3>Official title</h3><p>{r.title}</p></div>
          {note ? <div><h3>About the date</h3><p>{note.note}</p></div> : null}
          {people.length ? (
            <ul>
              {people.map((p) => {
                const photo = officialPhoto(authorKey(p.name))
                return (
                  <li key={p.name}>
                    {photo ? <img src={photo.src.replace('.webp', '-480.webp')} alt="" loading="lazy" /> : null}
                    <span>{p.role}<strong>{authorName(p.name)}</strong></span>
                  </li>
                )
              })}
            </ul>
          ) : null}
          <div className="record-links">
            <a className="solid-btn" href={r.document_url ?? r.request_copy_url ?? CONTACT_URL}>{r.document_url ? 'Open the document' : 'Request a copy'}</a>
            <a href={r.source_url}>See the official listing</a>
          </div>
          <p className="fine">Listed as {r.number}.{r.document_url ? '' : ' The municipal website has not posted the document itself.'}</p>
        </div>
      ) : null}
    </article>
  )
}

type FilterProps = { label: string; options: Option[]; value: string; onPick: (value: string) => void }

function FilterList({ label, options, value, onPick }: FilterProps) {
  return (
    <div role="group" aria-label={label}>
      <strong>{label}</strong>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onPick(o.value)}><span>{o.label}</span><span>{o.count}</span></button>
      ))}
    </div>
  )
}

function FilterSelect({ id, label, options, value, onPick }: FilterProps & { id: string }) {
  return (
    <label htmlFor={id}>{label}
      <select id={id} value={value} onChange={(e) => onPick(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}
      </select>
    </label>
  )
}
