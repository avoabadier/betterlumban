import Layout from '../components/Layout'
import { Arrow } from '../components/SectionHead'
import { charter } from '../lib/charter'
import { barangays, censusYear, MUNICIPAL_CHECKED_ON, townHall } from '../lib/data'
import { CONTACT_EMAIL, mailTo } from '../lib/contact'
import { fmtDate } from '../lib/format'
import { t, to } from '../lib/i18n'
import { rich } from '../lib/rich'
import { authorName, kindOf, officialLang, recordById, records, shortNumber, titleOf } from '../lib/legislation'

const OFFICIAL_SITE = 'https://www.lumbanlaguna.com'
const REPO = 'https://github.com/avoabadier/betterlumban'
const LTP_URL = 'https://lovethephilippines.com/data'

/** Resolution 169 of 2026: a long Filipino title that shows what the plain titles are for. */
const example = recordById(2295) ?? records[0]

const STEPS = [
  [t('We read the official source'), t('The council’s records, the Citizen’s Charter, census tables, and project and contract listings.')],
  [t('We write it plainly'), t('What it is, who it affects and what to do next, with the source and the date we checked it.')],
  [t('We fix mistakes quickly'), t('Report something wrong or out of date and we check it against the source and correct it. Every change is public on GitHub.')],
]

const SOURCES = [
  { name: 'Sangguniang Bayan of Lumban', gives: t('Ordinances, resolutions, officials, barangay captains and hotlines'), from: 'lumbanlaguna.com', href: OFFICIAL_SITE },
  { name: t('LGU Lumban on Facebook'), gives: t('Announcements and advisories'), from: t('Official page'), href: townHall.social_url ?? OFFICIAL_SITE },
  { name: 'Citizen’s Charter 2026', gives: t('Services, requirements, fees and processing times'), from: t('Municipality of Lumban'), href: charter.document_url },
  { name: 'Philippine Statistics Authority', gives: t('Population and barangay classification'), from: t('{year} census and PSGC', { year: censusYear }), href: barangays[0]?.source_url },
  { name: 'DPWH', gives: t('Project status, contract amounts and progress'), from: t('Through Love the Philippines'), href: 'https://transparency.dpwh.gov.ph' },
  { name: 'PhilGEPS', gives: t('Contract awards and bid notices'), from: t('Its open data files and Love the Philippines'), href: 'https://philgeps.gov.ph/CmsHomePages/open-data' },
  { name: t('BLGF and Commission on Audit'), gives: t('Reported finances'), from: t('Through TalaanPH and BetterGov.ph'), href: 'https://audits.bettergov.ph/lgu/mun-lumban-laguna' },
]

const PRINCIPLES = [
  [t('Checkable'), t('Each page names its source and the date we checked it.')],
  [t('Plain'), t('Short sentences, with no jargon.')],
  [t('Light'), t('Small pages for slow connections, built to work with a keyboard and a screen reader.')],
  [t('Free'), t('No ads, no fees, open source. It costs the people of Lumban ₱0.')],
]

const HELP = [
  { title: t('Report a correction'), text: t('Found something wrong or outdated? Tell us what and where.'), href: mailTo('Correction for BetterLumban') },
  { title: t('Contribute'), text: t('Help with writing, translation, design or code.'), href: REPO },
  { title: t('Suggest something'), text: t('A service, record or page residents would find useful.'), href: mailTo('Suggestion for BetterLumban') },
]

export default function About() {
  const checked = fmtDate(MUNICIPAL_CHECKED_ON)
  return (
    <Layout pageBg="#FFFFFF" footerTop="#0B3F8F">
      <section className="about-hero">
        <div className="about-hero-text">
          <nav aria-label={t('Breadcrumb')}><a href={to('/')}>{t('Home')}</a> <span aria-hidden="true">/</span> {t('About')}</nav>
          <div>
            <h1>{t('Made by neighbors, for Lumban')}</h1>
            <p>{t('BetterLumban is a free guide to town services, offices and public records. It puts official documents into plain words and links back to where they came from.')}</p>
          </div>
          <p>{rich('It follows the BetterLGU model from <a>BetterGov.ph</a>.', { a: (s) => <a href="https://bettergov.ph">{s}</a> })}</p>
        </div>
        <figure>
          <img src="/photos/embroidery-shop.webp" alt={t('A stall of embroidered dresses, barongs and painted fans, with a woman writing at the counter')} />
          <figcaption>{rich('<a>Photo: Valenzuela400, CC BY-SA 4.0</a>, via Wikimedia Commons, cropped', { a: (s) => <a href={to('/site-info#photos')}>{s}</a> })}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="noticeTitle" className="notice-band">
        <div>
          <div>
            <h2 id="noticeTitle">{t('This is not the official website of the municipality')}</h2>
            <p>{t('It is not run by the municipal government, and it is not part of the municipality’s own “Better Lumban” campaign. If anything here differs from what the town hall says, follow the town hall. We never ask for payment or personal documents.')}</p>
          </div>
          <a href={OFFICIAL_SITE}>{t('Go to the official site')}</a>
        </div>
      </section>

      <section aria-labelledby="howTitle" className="sec">
        <div className="sec-inner">
          <div className="sec-title">
            <h2 id="howTitle">{t('How a record becomes readable')}</h2>
            <p>{t('A real example: one {kind} the council passed on {date}.', { kind: t(example.type), date: fmtDate(example.approved_on) })}</p>
          </div>
          <div className="before-after">
            <div><h3>{t('As the council published it')}</h3><p lang={officialLang(example)}>{example.title}</p></div>
            <div>
              <h3>{t('As you read it here')}</h3>
              <p>{titleOf(example)}</p>
              <p>{t('{record}, by {authors}. Checked {date}.', { record: `${kindOf(example)} ${shortNumber(example)}`, authors: example.authors.map(authorName).join(', '), date: checked })} <a href={to(`/ordinances?q=${encodeURIComponent(example.number)}`)}>{t('See it in the records')}</a></p>
            </div>
          </div>
          <ol className="steps">
            {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>

      <section aria-labelledby="sourcesTitle" className="sec sec-mist">
        <div className="sec-inner side-split">
          <div className="sec-title">
            <h2 id="sourcesTitle">{t('Where our information comes from')}</h2>
            <p>{t('We only publish what an official source or a named publication has released first. Ordinances and resolutions start in 2024.')}</p>
            <p className="note">{rich('DPWH and PhilGEPS records come from the copies cleaned by <a>Love the Philippines</a>, used under CC BY 4.0. Municipal records last checked {date}. Short titles and summaries are not legal text, so read the official wording before relying on one.', { date: checked, a: (s) => <a href={LTP_URL}>{s}</a> })}</p>
          </div>
          <div className="sources">
            {SOURCES.map((s) => <a key={s.name} className="story" href={s.href}><h3>{s.name}</h3><span>{s.gives}</span><small>{s.from}</small></a>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="principlesTitle" className="sec">
        <div className="sec-inner">
          <div className="sec-title"><h2 id="principlesTitle">{t('What we hold ourselves to')}</h2></div>
          <div className="grid-4 principles">
            {PRINCIPLES.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="helpTitle" className="sec help-band">
        <div className="sec-inner side-split">
          <div className="sec-title">
            <h2 id="helpTitle">{t('Help make it better')}</h2>
            <p>{rich('Email <a>{email}</a>, or open an issue on GitHub. GitHub issues are public, so leave out personal details. Started by <b>@avoabadier</b>, and part of the <c>BetterLGU directory</c>.', {
              email: CONTACT_EMAIL, a: (s) => <a href={mailTo('BetterLumban')}>{s}</a>,
              b: (s) => <a href="https://github.com/avoabadier">{s}</a>, c: (s) => <a href="https://lgu.bettergov.ph">{s}</a>,
            })}</p>
          </div>
          <div className="help-links">
            {HELP.map((h) => <a key={h.title} className="row" href={h.href}><span><strong>{h.title}</strong>{h.text}</span><Arrow /></a>)}
          </div>
        </div>
      </section>
    </Layout>
  )
}
