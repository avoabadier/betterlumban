import { latest, total } from 'virtual:latest-records'
import { officials, MUNICIPAL_CHECKED_ON } from '../lib/data'
import { fmtDate } from '../lib/format'
import { ENGLISH, t, to } from '../lib/i18n'
import { isExecutive } from '../lib/people'
import { officialsCredit } from '../lib/photos'
import { PersonName, Portrait } from './Portrait'
import SectionHead, { Arrow } from './SectionHead'

export default function HomeGovernment() {
  return (
    <section aria-labelledby="govTitle" className="sec sec-mist">
      <div className="sec-inner">
        <div className="reveal" data-rv="govHead">
          <SectionHead id="govTitle" title={t('Your local government')} href={to('/government')} link={t('All officials and offices')}>
            {t('Who leads Lumban, and what the Sangguniang Bayan passed most recently.')}
          </SectionHead>
        </div>
        <div className="gov-split reveal" data-rv="govBody">
          <div className="gov-pair">
            {officials.filter(isExecutive).map((o) => (
              <a className="story person" key={o.name} href={to('/government#officials')}>
                <Portrait official={o} />
                <span className="person-text"><span className="person-role">{t(o.role)}</span><PersonName official={o} /></span>
              </a>
            ))}
          </div>
          <div className="ledger">
            <div className="ledger-head"><h3>{t('New from the Sangguniang Bayan')}</h3><a className="more-link row" href={to('/ordinances')}>{t('Search all {n}', { n: total })}<Arrow /></a></div>
            {latest.map((o) => (
              <a className="story ledger-row" key={o.id} href={to(`/ordinances?q=${encodeURIComponent(o.number)}`)}>
                <span className="ledger-no" aria-hidden="true">{o.shortNumber}</span>
                <span className="story-text">
                  <h4 lang={t(o.title) === o.title ? ENGLISH : undefined}>{t(o.title)}</h4>
                  <span className="story-meta">{t(o.kind)} {o.shortNumber}, {fmtDate(o.approvedOn)} · {o.authors}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
        <p className="fine">
          {t('These short titles are ours, not legal text. Open one for the full title as passed. Source: lumbanlaguna.com, checked {date}.', { date: fmtDate(MUNICIPAL_CHECKED_ON) })}
          {officialsCredit ? ' ' + t('Portraits: {names}.', { names: officialsCredit }) : ''}
        </p>
      </div>
    </section>
  )
}
