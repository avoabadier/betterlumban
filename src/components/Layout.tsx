import { useLayoutEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { elementForHash, jumpTo, useReveal } from '../lib/motion'
import LogoMark from './LogoMark'

/** Page body and footer, shown under the header in Shell.tsx. */
export default function Layout({ pageBg = '#F6F8FB', footerTop = pageBg, children }: { pageBg?: string; footerTop?: string; children: ReactNode }) {
  const { pathname, hash } = useLocation()
  useReveal()

  // On a new page, go to the #anchor if there is one, else to the top.
  useLayoutEffect(() => {
    jumpTo(elementForHash(hash))
  }, [pathname, hash])

  return (
<div style={{ background: pageBg }}>
<main>{children}</main>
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
<p style={{ margin: "0", fontSize: "13px", lineHeight: "1.7" }}>A volunteer, community-run guide. Not an official website of the Municipal Government of Lumban. If anything here differs from the town hall, follow the town hall.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>Explore</span>
<a href="/services" style={{ color: "#DCE6F5", textDecoration: "none" }}>Services</a>
<a href="/government" style={{ color: "#DCE6F5", textDecoration: "none" }}>Government</a>
<a href="/ordinances" style={{ color: "#DCE6F5", textDecoration: "none" }}>Ordinances</a>
<a href="/#glance" style={{ color: "#DCE6F5", textDecoration: "none" }}>Statistics</a>
<a href="/transparency" style={{ color: "#DCE6F5", textDecoration: "none" }}>Transparency</a>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>Official sources</span>
<a href="https://lumbanlaguna.com" style={{ color: "#DCE6F5", textDecoration: "none" }}>Sangguniang Bayan of Lumban</a>
<a href="https://www.facebook.com/LumbanLagunaOfficial" style={{ color: "#DCE6F5", textDecoration: "none" }}>LGU Lumban on Facebook</a>
<a href="https://www.gov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>GOV.PH</a>
<a href="https://data.gov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>Open Data Philippines</a>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>Community</span>
<a href="/about" style={{ color: "#DCE6F5", textDecoration: "none" }}>About BetterLumban</a>
<a href="https://github.com/avoabadier/betterlumban/issues/new" style={{ color: "#DCE6F5", textDecoration: "none" }}>Report a correction</a>
<a href="https://github.com/avoabadier/betterlumban" style={{ color: "#DCE6F5", textDecoration: "none" }}>Contribute on GitHub</a>
<a href="https://lgu.bettergov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>BetterLGU Directory</a>
<a href="https://bettergov.ph" style={{ color: "#DCE6F5", textDecoration: "none" }}>BetterGov.ph</a>
</div>
</div>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px", paddingTop: "20px", borderTop: "1px dashed rgba(220,230,245,0.35)", fontSize: "12px" }}>
<span style={{ fontWeight: "700", color: "#FFFFFF" }}>Cost to the people of Lumban: ₱0</span>
<span>Open source · Content [LICENSE] · Photos via Wikimedia Commons and the Municipality of Lumban · Accessibility · Privacy</span>
</div>
</div>
</footer>
</div>
  )
}
