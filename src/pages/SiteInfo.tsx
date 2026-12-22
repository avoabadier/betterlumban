import Layout from '../components/Layout'
import { CONTACT_EMAIL, mailTo } from '../lib/contact'
import { t, to } from '../lib/i18n'
import { rich } from '../lib/rich'

const REPO = 'https://github.com/avoabadier/betterlumban'

/** Links and bold words for rich(). */
const link = (href: string) => (s: string) => <a href={href}>{s}</a>
const bold = (s: string) => <strong>{s}</strong>

const PHOTOS: { what: string; file?: string; who: string; license: string; licenseUrl: string; changes: string }[] = [
  { what: t('Embroidery hoop on the Services page'), file: 'https://commons.wikimedia.org/wiki/File:Famous_Lumban_Laguna_embroidery_hoops_and_framesB.jpg', who: 'Valenzuela400', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: t('Resized, cropped to fit the page and tinted. Our edited copy is shared under the same license.') },
  { what: t('Embroidery stall on the About page'), file: 'https://commons.wikimedia.org/wiki/File:Famous_Lumban_Laguna_embroidery_iconic_Filipiniana_Mestiza_Bolero_F.jpg', who: 'Valenzuela400', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: t('Resized, cropped to fit the page. Our edited copy is shared under the same license.') },
  { what: t('Lake Caliraya on the home page'), who: 'Judgefloro', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', changes: t('Cropped, tinted and cut out along the hills.') },
]

export default function SiteInfo() {
  return (
    <Layout pageBg="#FFFFFF">
      <div className="site-info">
        <section className="page-hero">
          <div className="page-hero-inner">
            <div className="page-hero-text">
              <nav aria-label={t('Breadcrumb')}><a href={to('/')}>{t('Home')}</a> <span aria-hidden="true">/</span> {t('Privacy, licenses and accessibility')}</nav>
              <h1>{t('Privacy, licenses and accessibility')}</h1>
              <p>{t('What this site knows about you, how you can reuse its content, and how to tell us when it does not work for you.')}</p>
            </div>
          </div>
        </section>
        <section className="sec-inner" aria-label={t('Details')}>
          <section id="privacy" aria-labelledby="privacyTitle">
            <h2 id="privacyTitle">{t('Privacy')}</h2>
            <div>
              <p>{t('This site has no accounts, forms that send data, ads, cookies or visitor tracking. Searches run in your browser and are not sent to us.')}</p>
              <ul>
                <li>{rich('<b>Hosting.</b> The company that serves these pages receives your IP address and browser type, as every website host does.', { b: bold })}</li>
                <li>{rich('<b>Map.</b> When you scroll near the map on the home page, your browser downloads it from <a>OpenFreeMap</a>, which also sees your IP address.', { b: bold, a: link('https://openfreemap.org') })}</li>
                <li>{rich('<b>Your browser.</b> A short note may be kept until you close the tab, only to load a new version of the site once. It holds nothing about you.', { b: bold })}</li>
                <li>{rich('<b>Reports.</b> You can email <a>{email}</a>, and we use your message only to answer it and fix the site. Reports made on GitHub are public. In either, leave out personal details such as ID numbers, addresses and case records.', { b: bold, a: link(mailTo('BetterLumban')), email: CONTACT_EMAIL })}</li>
                <li>{rich('<b>Links.</b> Other websites, including the municipal website and Facebook, follow their own privacy rules.', { b: bold })}</li>
              </ul>
            </div>
          </section>

          <section id="licenses" aria-labelledby="licensesTitle">
            <h2 id="licensesTitle">{t('Using our content')}</h2>
            <div>
              <ul>
                <li>{rich('<b>Text we wrote.</b> Guides, short titles and summaries are under <a>CC BY 4.0</a>. You can copy and change them, even commercially, if you credit BetterLumban and link to the license.', { b: bold, a: link('https://creativecommons.org/licenses/by/4.0/') })}</li>
                <li>{rich('<b>Code.</b> The <a>source code</a> is under the MIT License.', { b: bold, a: link(REPO) })}</li>
                <li>{rich('<b>Official records.</b> Ordinances, resolutions, the Citizen’s Charter and other government works are not ours to license. Under Section 176 of the Intellectual Property Code (RA 8293), government works have no copyright, but using one for profit needs approval from the agency that made it.', { b: bold })}</li>
                <li>{rich('<b>Projects and contracts.</b> The records are from DPWH and PhilGEPS. We use the copies cleaned by <a>Love the Philippines</a>, under <c>CC BY 4.0</c>.', { b: bold, a: link('https://lovethephilippines.com/data'), c: link('https://creativecommons.org/licenses/by/4.0/') })}</li>
                <li>{rich('<b>Map.</b> Map data is from <a>OpenStreetMap contributors</a> (ODbL), drawn with <c>OpenMapTiles</c> and served by <d>OpenFreeMap</d>. Boundaries are from the PSA, through <e>philippines-json-maps</e> (MIT).', { b: bold, a: link('https://www.openstreetmap.org/copyright'), c: link('https://openmaptiles.org'), d: link('https://openfreemap.org'), e: link('https://github.com/faeldon/philippines-json-maps') })}</li>
                <li>{rich('<b>Software.</b> The open-source libraries and font this site uses are listed with their licenses in <a>licenses.txt</a>.', { b: bold, a: (s) => <a href="/licenses.txt" target="_blank">{s}</a> })}</li>
              </ul>
            </div>
          </section>

          <section id="photos" aria-labelledby="photosTitle">
            <h2 id="photosTitle">{t('Photo credits')}</h2>
            <div>
              <ul>
                {PHOTOS.map((p) => (
                  <li key={p.what}>{rich('<b>{what}.</b> By {who}, <a>{license}</a>, via <c>Wikimedia Commons</c>.', { what: p.what, who: p.who, license: p.license, b: bold, a: link(p.licenseUrl), c: p.file ? link(p.file) : (s) => s })} {p.changes}</li>
                ))}
                <li>{rich('<b>News photos and officials’ portraits.</b> From the <a>municipal website</a>, which says its content is in the public domain unless stated otherwise. Each news photo links to its post. The CC BY 4.0 license above does not cover them.', { b: bold, a: link('https://www.lumbanlaguna.com') })}</li>
              </ul>
              <p>{rich('If a photo here is yours and the credit is wrong, or you want it taken down, please <a>tell us</a>.', { a: link(mailTo('Photo on BetterLumban')) })}</p>
            </div>
          </section>

          <section id="accessibility" aria-labelledby="accessibilityTitle">
            <h2 id="accessibilityTitle">{t('Accessibility')}</h2>
            <div>
              <p>{t('We aim to meet WCAG 2.2 level AA. Pages are checked with an automated tool at phone and desktop sizes, which cannot find every problem, and they have not been tested by people who use screen readers.')}</p>
              <p>{rich('Known limits: official titles, offices and service names stay in the language of the document they come from, and the documents we link to are PDFs we do not control. The barangay names on the map are also listed as text on the <a>Government page</a>.', { a: link(to('/government#barangays')) })}</p>
              <p>{rich('If something does not work for you, <a>report it</a> and say which page, device and browser you use.', { a: link(mailTo('Accessibility problem on BetterLumban')) })}</p>
            </div>
          </section>
        </section>
      </div>
    </Layout>
  )
}
