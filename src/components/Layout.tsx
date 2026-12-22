import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSmoothScroll } from '../lib/motion'

type NavItem = { label: string; href: string; match: (path: string, hash: string) => boolean }

const NAV: NavItem[] = [
  { label: 'Services', href: '/services', match: (p) => p.startsWith('/services') },
  { label: 'Government', href: '/government', match: (p) => p === '/government' },
  { label: 'Ordinances', href: '/ordinances', match: (p) => p === '/ordinances' },
  { label: 'Emergency', href: '/#emergency', match: () => false },
  { label: 'Statistics', href: '/#glance', match: () => false },
  { label: 'Transparency', href: '/transparency', match: (p) => p === '/transparency' },
  { label: 'About', href: '/about', match: (p) => p === '/about' },
]

const NAV_OFF = { padding: "10px 14px", borderRadius: "8px", fontWeight: "600", fontSize: "15px", color: "#0F1B2D", textDecoration: "none" } as const
const NAV_ON = { padding: "10px 14px", borderRadius: "8px", fontWeight: "700", fontSize: "15px", color: "#0B4FB3", background: "#EEF4FD", textDecoration: "none" } as const

/** Utility bar, sticky header and footer shared by every page (design/pages/*.dc.html). */
export default function Layout({ pageBg = '#F6F8FB', footerTop = pageBg, children }: { pageBg?: string; footerTop?: string; children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const smoother = useSmoothScroll(pathname)

  // Route plain <a href="/..."> clicks through the router so the markup can stay as in the mockups.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target || a.hasAttribute('download')) return
      const href = a.getAttribute('href')
      if (!href) return
      if (href === '#') { e.preventDefault(); return }
      if (href.startsWith('#')) {
        const el = document.getElementById(decodeURIComponent(href.slice(1)))
        if (!el) return
        e.preventDefault()
        scrollToEl(el)
        history.replaceState(null, '', href)
        return
      }
      if (!href.startsWith('/') || href.startsWith('//')) return
      e.preventDefault()
      navigate(href)
    }
    function scrollToEl(el: HTMLElement) {
      const s = smoother.current
      if (s) s.scrollTo(el, true, 'top 96px')
      else el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate, smoother])

  // After a route change, go to the #anchor if there is one, else to the top.
  useEffect(() => {
    const id = hash ? decodeURIComponent(hash.slice(1)) : ''
    const t = setTimeout(() => {
      const el = id ? document.getElementById(id) : null
      const s = smoother.current
      if (el) { if (s) s.scrollTo(el, false, 'top 96px'); else el.scrollIntoView() }
      else { if (s) s.scrollTo(0, false); else window.scrollTo(0, 0) }
    }, 60)
    return () => clearTimeout(t)
  }, [pathname, hash, smoother])

  return (
<div id="smooth-wrapper"><div id="smooth-content">
<div style={{ fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif", color: "#0F1B2D", background: pageBg, width: "100%" }}>
<div style={{ background: "#0A2A5E", color: "#DCE6F5", fontSize: "13px" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 24px", display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "center", justifyContent: "space-between" }}>
<span>Volunteer-run community guide · Not an official website of the Municipality of Lumban</span>
<div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
<a href="#" aria-current="true" style={{ color: "#FFFFFF", fontWeight: "700", textDecoration: "none" }}>English</a>
<a href="#" title="Filipino translation coming soon" style={{ color: "#DCE6F5", textDecoration: "none" }}>Filipino</a>
</div>
</div>
</div>
<header style={{ position: "sticky", top: "0", zIndex: "40", background: "#FFFFFF", borderBottom: "1px solid #E3E9F2" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "14px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 32px", justifyContent: "space-between" }}>
<a href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none", color: "#0F1B2D" }}>
<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 5 H40 V25 C40 35 33 41 24 45 C15 41 8 35 8 25 Z" fill="#0B4FB3"></path><path d="M8 5 H40 V20.5 C34 16.4 14 16.4 8 20.5 Z" fill="#EEF4FD"></path><path d="M17.6 11.8 L13.5 11.4 M18.7 8.9 L15.2 6.6 M21.0 6.8 L19.0 3.1 M24.0 6.1 L24.0 1.9 M27.0 6.8 L29.0 3.1 M29.3 8.9 L32.8 6.6 M30.4 11.8 L34.5 11.4" stroke="#F5B700" strokeWidth="1.6" strokeLinecap="round"></path><path d="M18.0 10.3 L15.9 9.6 M19.7 7.7 L18.2 6.1 M22.5 6.3 L21.9 4.2 M25.5 6.3 L26.1 4.2 M28.3 7.7 L29.8 6.1 M30.0 10.3 L32.1 9.6" stroke="#F5B700" strokeWidth="1.1" strokeLinecap="round"></path><circle cx="24" cy="12.5" r="5" fill="#F5B700"></circle><path d="M8 19 C11 16.6 15 15.8 18 16.6 C21 15.4 26 15.8 28 17 C32 15.6 37 16.4 40 18.6 V21 H8 Z" fill="#8FB0E6"></path><path d="M8 20.5 C14 16.4 34 16.4 40 20.5 V23.2 C34 19.6 14 19.6 8 23.2 Z" fill="#0B3F8F"></path><path d="M23.2 18.7 C23.6 16.6 23.6 14.6 23.4 12.6 H24.6 C24.4 14.6 24.4 16.6 24.8 18.7 Z M23.6 15 L21.6 13.4 M24.4 14.6 L26.4 13" fill="#0A2A5E" stroke="#0A2A5E" strokeWidth="0.7" strokeLinecap="round"></path><path d="M24 6.4 C26.4 6.4 27.8 7.8 27.9 9.4 C30 9.6 31 11.2 30.6 12.8 C30.2 14.4 28.6 15 27.2 14.6 C26.4 15.6 25.2 15.8 24 15.3 C22.8 15.8 21.6 15.6 20.8 14.6 C19.4 15 17.8 14.4 17.4 12.8 C17 11.2 18 9.6 20.1 9.4 C20.2 7.8 21.6 6.4 24 6.4 Z" fill="#0B4FB3"></path><path d="M27.9 9.4 C30 9.6 31 11.2 30.6 12.8 C30.2 14.4 28.6 15 27.2 14.6 C26.4 15.6 25.2 15.8 24 15.3 C25.6 14.6 27 12.6 27.9 9.4 Z" fill="#0B3F8F"></path><path d="M19.8 24.4 L24 26.2 L28.2 24.4 L32.4 26.8 L31 30.2 L29.4 29.5 V38 H18.6 V29.5 L17 30.2 L15.6 26.8 Z" fill="#FFFFFF"></path><path d="M29.4 29.5 V38 H26.6 C27.6 34.8 28 31.6 28.2 28.4 Z" fill="#0B3F8F" opacity="0.14"></path><path d="M22.4 25 L24 27 L25.6 25" stroke="#0B4FB3" strokeWidth="0.9" fill="none"></path><path d="M24 28 V36.8" stroke="#0B4FB3" strokeWidth="0.9" strokeDasharray="1.2 1.1"></path><path d="M12.6 40 q2.9 -1.7 5.8 0 t5.8 0 t5.8 0 t5.8 0 M16.8 43 q2.4 -1.4 4.8 0 t4.8 0 t4.8 0" stroke="#FFFFFF" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.7"></path><path d="M8 5 H40 V25 C40 35 33 41 24 45 C15 41 8 35 8 25 Z" fill="none" stroke="#0A2A5E" strokeWidth="2"></path></svg>
<span style={{ display: "flex", flexDirection: "column", lineHeight: "1.15" }}>
<span style={{ fontWeight: "800", fontSize: "20px", letterSpacing: "-0.01em" }}>Better<span style={{ color: "#0B4FB3" }}>Lumban</span></span>
<span style={{ fontSize: "12px", color: "#4A5A70" }}>Lumban, Laguna · Embroidery Capital of the Philippines</span>
</span>
</a>
<nav aria-label="Main" style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
{NAV.map((n) => {
  const current = n.match(pathname, hash)
  return (
    <a key={n.label} href={n.href} aria-current={current ? 'page' : undefined} style={current ? NAV_ON : NAV_OFF}>{n.label}</a>
  )
})}
</nav>
</div>
</header>

<main>{children}</main>
<footer style={{ background: "#0A2A5E", color: "#DCE6F5" }}>
<svg aria-hidden="true" viewBox="0 0 1200 24" preserveAspectRatio="none" width="100%" height="24" style={{ display: "block", background: footerTop }}><path d="M0 24 V12 C 100 0 200 0 300 12 S 500 24 600 12 S 800 0 900 12 S 1100 24 1200 12 V24 Z" fill="#0A2A5E"></path></svg>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 24px 28px", display: "flex", flexDirection: "column", gap: "36px" }}>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "32px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ fontWeight: "800", fontSize: "19px", color: "#FFFFFF" }}>Better<span style={{ fontWeight: "500" }}>Lumban</span></span>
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
</div></div>
  )
}
