import { latest, total } from 'virtual:latest-records'
import { officials, SNAPSHOT_CHECKED_ON } from '../lib/data'
import { fmtDate } from '../lib/format'
import { isExecutive } from '../lib/people'
import { officialsCredit } from '../lib/photos'
import { PersonName, Portrait } from './Portrait'
import SectionHead, { Arrow } from './SectionHead'

export default function HomeGovernment() {
  return (
    <section aria-labelledby="govTitle" className="sec sec-mist">
      <div className="sec-inner">
        <div className="reveal" data-rv="govHead">
          <SectionHead id="govTitle" title="Your local government" href="/government" link="All officials and offices">
            Who leads Lumban, and what the Sangguniang Bayan passed most recently.
          </SectionHead>
        </div>
        <div className="gov-split reveal" data-rv="govBody">
          <div className="gov-pair">
            {officials.filter(isExecutive).map((o) => (
              <a className="story person" key={o.name} href="/government#officials">
                <Portrait official={o} />
                <span className="person-text"><span className="person-role">{o.role}</span><PersonName official={o} /></span>
              </a>
            ))}
          </div>
          <div className="ledger">
            <div className="ledger-head"><h3>New from the Sangguniang Bayan</h3><a className="more-link row" href="/ordinances">Search all {total}<Arrow /></a></div>
            {latest.map((o) => (
              <a className="story ledger-row" key={o.id} href={`/ordinances?q=${encodeURIComponent(o.number)}`}>
                <span className="ledger-no" aria-hidden="true">{o.shortNumber}</span>
                <span className="story-text">
                  <h4>{o.title}</h4>
                  <span className="story-meta">{o.kind} {o.shortNumber}, {fmtDate(o.approvedOn)} · {o.authors}</span>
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
