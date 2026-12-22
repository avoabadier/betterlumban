import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { elementForHash, jumpTo, useReveal } from '../lib/motion'
import { mailTo } from '../lib/contact'
import { t, to } from '../lib/i18n'
import { documentTitle, metaFor } from '../lib/page-meta'
import LogoMark from './LogoMark'

/** The page a visitor lands on keeps the browser's own focus; only later pages move it. */
let landed = ''

/** Page body and footer, shown under the header in Shell.tsx. `title` is only needed when the address alone does not say it. */
export default function Layout({ pageBg = '#F6F8FB', footerTop = pageBg, title, children }: { pageBg?: string; footerTop?: string; title?: string; children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const main = useRef<HTMLElement>(null)
  useReveal()

  const tabTitle = documentTitle(title ?? t(metaFor(pathname)?.title ?? ''))
  useEffect(() => { document.title = tabTitle }, [tabTitle])

  // Screen readers start reading a new page from its top, not from the link that opened it.
  useEffect(() => {
    if (landed && landed !== pathname) main.current?.focus({ preventScroll: true })
    landed = pathname
  }, [pathname])

  // On a new page, go to the #anchor if there is one, else to the top.
  useLayoutEffect(() => {
    jumpTo(elementForHash(hash))
  }, [pathname, hash])

  return (
<div style={{ background: pageBg }}>
<main id="main" ref={main} tabIndex={-1}>{children}</main>
{/* The page colour behind the wave is part of the footer, so display scaling cannot leave a line around the wave. */}
<footer style={{ background: `linear-gradient(${footerTop} 23px, #0A2A5E 23px)`, color: "#DCE6F5" }}>
<svg aria-hidden="true" viewBox="0 0 1200 24" preserveAspectRatio="none" width="100%" height="24" style={{ display: "block" }}><path d="M0 24 V12 C 100 0 200 0 300 12 S 500 24 600 12 S 800 0 900 12 S 1100 24 1200 12 V24 Z" fill="#0A2A5E"></path></svg>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 24px 28px", display: "flex", flexDirection: "column", gap: "36px" }}>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "32px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ display: "flex", alignItems: "center", gap: "12px", color: "#FFFFFF" }}>
<LogoMark size={48} />
<span style={{ fontWeight: "800", fontSize: "21px", letterSpacing: "-0.03em" }}>BetterLumban</span>
</span>
<p style={{ margin: "0", fontSize: "13px", lineHeight: "1.7" }}>{t('An independent community guide. Not run by the Municipal Government of Lumban, or part of its “Better Lumban” campaign. If anything here differs from the town hall, follow the town hall.')}</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>{t('Explore')}</span>
<a href={to('/services')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Services')}</a>
<a href={to('/government')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Government')}</a>
<a href={to('/ordinances')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Ordinances')}</a>
<a href={to('/#glance')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Statistics')}</a>
<a href={to('/transparency')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Transparency')}</a>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>{t('Official sources')}</span>
<a href="https://www.lumbanlaguna.com" style={{ color: "#DCE6F5", textDecoration: "none" }}>Sangguniang Bayan of Lumban</a>
<a href="https://www.facebook.com/LumbanLagunaOfficial" style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('LGU Lumban on Facebook')}</a>
<a href="https://www.gov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>GOV.PH</a>
<a href="https://data.gov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>Open Data Philippines</a>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>{t('Community')}</span>
<a href={to('/about')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('About BetterLumban')}</a>
<a href={mailTo('Correction for BetterLumban')} style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Report a correction')}</a>
<a href="https://github.com/avoabadier/betterlumban" style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('Contribute on GitHub')}</a>
<a href="https://lgu.bettergov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>{t('BetterLGU Directory')}</a>
<a href="https://bettergov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>BetterGov.ph</a>
</div>
</div>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px", paddingTop: "20px", borderTop: "1px dashed rgba(220,230,245,0.35)", fontSize: "12px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>{t('Cost to the people of Lumban: ₱0')}</span>
<span style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px" }}><a href={to('/site-info#licenses')} style={{ color: "#DCE6F5" }}>{t('Text CC BY 4.0, code MIT')}</a><a href={to('/site-info#photos')} style={{ color: "#DCE6F5" }}>{t('Photo credits')}</a><a href={to('/site-info#privacy')} style={{ color: "#DCE6F5" }}>{t('Privacy')}</a><a href={to('/site-info#accessibility')} style={{ color: "#DCE6F5" }}>{t('Accessibility')}</a></span>
</div>
</div>
</footer>
</div>
  )
}
