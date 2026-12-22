import { officials, SNAPSHOT_CHECKED_ON, type Legislation } from '../lib/data'
import { fmtDate } from '../lib/format'
import { authorName, kindOf, records, shortNumber, titleOf } from '../lib/legislation'
import type { Rv } from '../lib/motion'
import { isExecutive } from '../lib/people'
import { officialsCredit } from '../lib/photos'
import { PersonName, Portrait } from './Portrait'
import SectionHead, { Arrow } from './SectionHead'

const latest = records.slice(0, 4)
const authorsOf = (r: Legislation) => r.authors.map(authorName).join(', ')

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
            <div className="ledger-head"><h3>New from the Sangguniang Bayan</h3><a className="more-link row" href="/ordinances">Search all {records.length}<Arrow /></a></div>
            {latest.map((o) => (
              <a className="story ledger-row" key={o.municipal_record_id} href={`/ordinances?q=${encodeURIComponent(o.number)}`}>
                <span className="ledger-no" aria-hidden="true">{shortNumber(o)}</span>
                <span className="story-text">
                  <h4>{titleOf(o)}</h4>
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
