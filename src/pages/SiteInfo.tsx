import Layout from '../components/Layout'
import { CONTACT_EMAIL, mailTo } from '../lib/contact'

const REPO = 'https://github.com/avoabadier/betterlumban'

const PHOTOS: { what: string; file?: string; who: string; license: string; licenseUrl: string; changes: string }[] = [
  { what: 'Embroidery hoop on the Services page', file: 'https://commons.wikimedia.org/wiki/File:Famous_Lumban_Laguna_embroidery_hoops_and_framesB.jpg', who: 'Valenzuela400', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: 'Resized, cropped to fit the page and tinted. Our edited copy is shared under the same license.' },
  { what: 'Embroidery stall on the About page', file: 'https://commons.wikimedia.org/wiki/File:Famous_Lumban_Laguna_embroidery_iconic_Filipiniana_Mestiza_Bolero_F.jpg', who: 'Valenzuela400', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: 'Resized, cropped to fit the page. Our edited copy is shared under the same license.' },
  { what: 'Lake Caliraya on the home page', who: 'Judgefloro', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', changes: 'Cropped, tinted and cut out along the hills.' },
]

export default function SiteInfo() {
  return (
    <Layout pageBg="#FFFFFF">
      <div className="site-info">
        <section className="page-hero">
          <div className="page-hero-inner">
            <div className="page-hero-text">
              <nav aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> Privacy, licenses and accessibility</nav>
              <h1>Privacy, licenses and accessibility</h1>
              <p>What this site knows about you, how you can reuse its content, and how to tell us when it does not work for you.</p>
            </div>
          </div>
        </section>
        <section className="sec-inner" aria-label="Details">
          <section id="privacy" aria-labelledby="privacyTitle">
            <h2 id="privacyTitle">Privacy</h2>
            <div>
              <p>This site has no accounts, forms that send data, ads, cookies or visitor tracking. Searches run in your browser and are not sent to us.</p>
              <ul>
                <li><strong>Hosting.</strong> The company that serves these pages receives your IP address and browser type, as every website host does.</li>
                <li><strong>Map.</strong> When you scroll near the map on the home page, your browser downloads it from <a href="https://openfreemap.org">OpenFreeMap</a>, which also sees your IP address.</li>
                <li><strong>Your browser.</strong> A short note may be kept until you close the tab, only to load a new version of the site once. It holds nothing about you.</li>
                <li><strong>Reports.</strong> You can email <a href={mailTo('BetterLumban')}>{CONTACT_EMAIL}</a>, and we use your message only to answer it and fix the site. Reports made on GitHub are public. In either, leave out personal details such as ID numbers, addresses and case records.</li>
                <li><strong>Links.</strong> Other websites, including the municipal website and Facebook, follow their own privacy rules.</li>
              </ul>
            </div>
          </section>

          <section id="licenses" aria-labelledby="licensesTitle">
            <h2 id="licensesTitle">Using our content</h2>
            <div>
              <ul>
                <li><strong>Text we wrote.</strong> Guides, short titles and summaries are under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. You can copy and change them, even commercially, if you credit BetterLumban and link to the license.</li>
                <li><strong>Code.</strong> The <a href={REPO}>source code</a> is under the MIT License.</li>
                <li><strong>Official records.</strong> Ordinances, resolutions, the Citizen’s Charter and other government works are not ours to license. Under Section 176 of the Intellectual Property Code (RA 8293), government works have no copyright, but using one for profit needs approval from the agency that made it.</li>
                <li><strong>Projects and contracts.</strong> The records are from DPWH and PhilGEPS. We use the copies cleaned by <a href="https://lovethephilippines.com/data">Love the Philippines</a>, under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li>
                <li><strong>Map.</strong> Map data is from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL), drawn with <a href="https://openmaptiles.org">OpenMapTiles</a> and served by <a href="https://openfreemap.org">OpenFreeMap</a>. Boundaries are from the PSA, through <a href="https://github.com/faeldon/philippines-json-maps">philippines-json-maps</a> (MIT).</li>
                <li><strong>Software.</strong> The open-source libraries and font this site uses are listed with their licenses in <a href="/licenses.txt" target="_blank">licenses.txt</a>.</li>
              </ul>
            </div>
          </section>

          <section id="photos" aria-labelledby="photosTitle">
            <h2 id="photosTitle">Photo credits</h2>
            <div>
              <ul>
                {PHOTOS.map((p) => (
                  <li key={p.what}><strong>{p.what}.</strong> By {p.who}, <a href={p.licenseUrl}>{p.license}</a>, via {p.file ? <a href={p.file}>Wikimedia Commons</a> : 'Wikimedia Commons'}. {p.changes}</li>
                ))}
                <li><strong>News photos and officials’ portraits.</strong> From the <a href="https://www.lumbanlaguna.com">municipal website</a>, which says its content is in the public domain unless stated otherwise. Each news photo links to its post. The CC BY 4.0 license above does not cover them.</li>
              </ul>
              <p>If a photo here is yours and the credit is wrong, or you want it taken down, please <a href={mailTo('Photo on BetterLumban')}>tell us</a>.</p>
            </div>
          </section>

          <section id="accessibility" aria-labelledby="accessibilityTitle">
            <h2 id="accessibilityTitle">Accessibility</h2>
            <div>
              <p>We aim to meet WCAG 2.2 level AA. Pages are checked with an automated tool at phone and desktop sizes, which cannot find every problem, and they have not been tested by people who use screen readers.</p>
              <p>Known limits: the site is only in English for now, some official titles are in Filipino, and the documents we link to are PDFs we do not control. The barangay names on the map are also listed as text on the <a href="/government#barangays">Government page</a>.</p>
              <p>If something does not work for you, <a href={mailTo('Accessibility problem on BetterLumban')}>report it</a> and say which page, device and browser you use.</p>
            </div>
          </section>
        </section>
      </div>
    </Layout>
  )
}
