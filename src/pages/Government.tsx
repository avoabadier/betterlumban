import Layout from '../components/Layout'
import { PersonName, Portrait } from '../components/Portrait'
import SectionHead from '../components/SectionHead'
import { barangays, censusYear, hotlines, MUNICIPAL_CHECKED_ON, officials, offices, townHall, type Official } from '../lib/data'
import { fmtDate, telHref } from '../lib/format'
import { ENGLISH, t, to } from '../lib/i18n'
import { committees, isCouncilor, isElected, isExecutive } from '../lib/people'
import { officialsCredit } from '../lib/photos'
import { rich } from '../lib/rich'

const executive = officials.filter(isExecutive)
const council = officials.filter(isCouncilor)
const others = officials.filter((o) => !isExecutive(o) && !isCouncilor(o))

const ROLE_LABELS: Record<string, string> = {
  'LNB President': 'Liga ng mga Barangay President',
  'Secretary to the Sangguniang Bayan I': t('Secretary to the Sanggunian'),
}
const roleOf = (o: Official) => ROLE_LABELS[o.role] ?? t(o.role)

export default function Government() {
  const checked = fmtDate(MUNICIPAL_CHECKED_ON)

  return (
    <Layout pageBg="#FFFFFF">
      <section id="officials" aria-label={t('Mayor and vice mayor')} className="gov-hero">
        <div className="sec-inner">
          <div className="gov-intro reveal" data-rv="h0">
            <nav aria-label={t('Breadcrumb')}><a href={to('/')}>{t('Home')}</a> <span aria-hidden="true">/</span> {t('Government')}</nav>
            <h1>{t('Your local government')}</h1>
            <p>{rich('The people elected to lead Lumban for <b>2025–2028</b>, the committees they sit on, and how to reach their offices.', { b: (s) => <span className="nowrap">{s}</span> })}</p>
            <div className="gov-jump">
              <a href="#council">Sangguniang Bayan</a>
              <a href="#contacts">{t('Offices and hotlines')}</a>
              <a href="#barangays">{t('Barangays')}</a>
            </div>
          </div>
          <div className="gov-lead reveal" data-rv="h1">
            {executive.map((o) => (
              <article className="person" key={o.name}>
                <Portrait official={o} sizes="(max-width: 900px) 50vw, 380px" eager />
                <div className="person-text"><span className="person-role">{t(o.role)}</span><PersonName official={o} as="h2" /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="council" aria-labelledby="councilTitle" className="sec">
        <div className="sec-inner">
          <SectionHead id="councilTitle" title="Sangguniang Bayan" href={council[0]?.source_url ?? 'https://www.lumbanlaguna.com/legislative'} link={t('Official roster')}>
            {t('Lumban’s municipal councilors and the committees listed for each.')}
          </SectionHead>
          <div className="council grid-4 reveal" data-rv="b0">
            {council.map((o) => (
              <article className="person" key={o.name}>
                <Portrait official={o} />
                <PersonName official={o} />
                <ul aria-label={t('Committees')}>{committees(o).map((c) => <li key={c} lang={ENGLISH}>{c}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="council-others reveal" data-rv="b1">
            {others.map((o) => (
              <article key={o.name}>
                <Portrait official={o} sizes="132px" />
                <div className="person-text">
                  <span className="person-role">{roleOf(o)}</span>
                  <PersonName official={o} />
                  {isElected(o) ? <span className="person-note" lang={ENGLISH}>{committees(o).join('; ')}</span> : null}
                </div>
              </article>
            ))}
          </div>
          <p className="fine">
            {t('Names, roles and committees as listed on lumbanlaguna.com, checked {date}.', { date: checked })}
            {officialsCredit ? ' ' + t('Portraits: {names}.', { names: officialsCredit }) : ''}
          </p>
        </div>
      </section>

      <section id="contacts" aria-labelledby="contactsTitle" className="sec sec-mist">
        <div className="sec-inner">
          <SectionHead id="contactsTitle" title={t('Offices and hotlines')} href={townHall.source_url} link={t('Contact source')}>
            {t('Tap a number to call. Only details the municipal website lists are shown, checked {date}.', { date: checked })}
          </SectionHead>
          <div className="contact-split reveal" data-rv="b2">
            <div className="hall">
              <h3>{t(townHall.office)}</h3>
              <dl>
                {townHall.address ? <div><dt>{t('Visit')}</dt><dd>{townHall.address}</dd></div> : null}
                {townHall.hours ? <div><dt>{t('Hours')}</dt><dd>{t(townHall.hours)}</dd></div> : null}
                <div><dt>{t('Phone')}</dt><dd>{townHall.phones.map((p) => <a key={p} href={telHref(p)}>{p}</a>)}</dd></div>
                {townHall.email ? <div><dt>Email</dt><dd><a href={`mailto:${townHall.email}`}>{townHall.email}</a></dd></div> : null}
                {townHall.social_url ? <div><dt>Facebook</dt><dd><a href={townHall.social_url}>{townHall.social_url.split('/').pop()}</a></dd></div> : null}
              </dl>
            </div>
            <ul className="hotlines">
              {[...hotlines, ...offices].map((h) => (
                <li key={h.office}>
                  <span className="hotline-name">{h.office}{h.note ? <small>{t(h.note)}</small> : null}</span>
                  <span className="hotline-numbers">{h.phones.map((p) => <a key={p} href={telHref(p)} aria-label={t('Call {office} at {number}', { office: h.office, number: p })}>{p}</a>)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="barangays" aria-labelledby="barangaysTitle" className="sec">
        <div className="sec-inner">
          <SectionHead id="barangaysTitle" title={t('Sixteen barangays')} href={barangays[0]?.source_url} link={t('PSA source')}>
            {rich('Population from the {year} census, with the PSA’s urban or rural class and PSGC code, checked {date}. Barangay captains as listed on the <a>municipal website</a>, checked {captainDate}.', {
              year: censusYear, date: fmtDate(barangays[0]?.checked_on), captainDate: fmtDate(barangays[0]?.captain_checked_on),
              a: (s) => <a href={barangays[0]?.captain_source_url}>{s}</a>,
            })}
          </SectionHead>
          <ul className="brgy-grid grid-4 reveal" data-rv="b3">
            {barangays.map((b) => (
              <li key={b.psgc}><strong>{b.name}</strong><strong className="brgy-pop">{b.population.toLocaleString('en-US')}</strong>{b.captain_as_listed ? <span className="brgy-captain">{t('Captain {name}', { name: b.captain_as_listed })}</span> : null}<span>{t(b.urban_rural)} · PSGC {b.psgc}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </Layout>
  )
}
