import plainTitles from '../../data/plain-titles.json'
import { legislation, officials, SNAPSHOT_CHECKED_ON, type Legislation } from '../lib/data'
import { fmtDate, nameCase } from '../lib/format'
import type { Rv } from '../lib/motion'
import { isExecutive } from '../lib/people'
import { officialsCredit } from '../lib/photos'
import { PersonName, Portrait } from './Portrait'
import SectionHead, { Arrow } from './SectionHead'

const LATEST = 4
const plain = new Map(plainTitles.map((t) => [t.municipal_record_id, t.plain_title]))

const latest = [...legislation].sort((a, b) =>
  (b.approved_on ?? '').localeCompare(a.approved_on ?? '') || b.municipal_record_id - a.municipal_record_id).slice(0, LATEST)

const shortNumber = (o: Legislation) => /\d+/.exec(o.number)?.[0] ?? ''
const authorsOf = (o: Legislation) => o.authors.map((a) => nameCase(a).replace(/^Hon\.\s*/, '')).join(', ')
const kindOf = (o: Legislation) => o.type.charAt(0).toUpperCase() + o.type.slice(1)

export default function HomeGovernment({ rv }: { rv: Rv }) {
  const reveal = (key: string) => ({ 'data-rv': key, style: { opacity: rv[key].o, transform: `translateY(${rv[key].y}px)` } })
  return (
    <section aria-labelledby="govTitle" className="sec sec-mist">
      <div className="sec-inner">
        <div className="reveal" {...reveal('govHead')}>
          <SectionHead id="govTitle" title="Your local government" href="/government" link="All officials and offices">
            Who leads Lumban, and what the Sangguniang Bayan passed most recently.
          </SectionHead>
        </div>
        <div className="gov-split reveal" {...reveal('govBody')}>
          <div className="gov-pair">
            {officials.filter(isExecutive).map((o) => (
              <a className="story person" key={o.name} href="/government#officials">
                <Portrait official={o} />
                <span className="person-text"><span className="person-role">{o.role}</span><PersonName official={o} /></span>
              </a>
            ))}
          </div>
          <div className="ledger">
            <div className="ledger-head"><h3>New from the Sangguniang Bayan</h3><a className="more-link row" href="/ordinances">Search all {legislation.length}<Arrow /></a></div>
            {latest.map((o) => (
              <a className="story ledger-row" key={o.municipal_record_id} href={`/ordinances?q=${encodeURIComponent(o.number)}`}>
                <span className="ledger-no" aria-hidden="true">{shortNumber(o)}</span>
                <span className="story-text">
                  <h4>{plain.get(o.municipal_record_id) ?? o.title}</h4>
                  <span className="story-meta">{kindOf(o)} {shortNumber(o)}, {fmtDate(o.approved_on)} · {authorsOf(o)}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
        <p className="fine">
          Volunteers shorten the titles into plain language. Open one for the full title as passed. Source: lumbanlaguna.com, checked {fmtDate(SNAPSHOT_CHECKED_ON)}.
          {officialsCredit ? ` Portraits: ${officialsCredit}.` : ''}
        </p>
      </div>
    </section>
  )
}
