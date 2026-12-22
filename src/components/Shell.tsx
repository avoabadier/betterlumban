import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { elementForHash, scrollToElement, useSmoothScroll } from '../lib/motion'
import { preloadPage } from '../routes'
import LogoMark from './LogoMark'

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

/** Utility bar and sticky header. They stay in place while the page below them changes. */
export default function Shell() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  useSmoothScroll()
  const header = useRef<HTMLElement>(null)

  // The menu wraps to more rows on narrow windows: anchors stop below the header at any height (index.css).
  useEffect(() => {
    const el = header.current
    if (!el) return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--header-height', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Route plain <a href="/..."> clicks through the router so the markup can stay as in the mockups.
  useEffect(() => {
    const linkFrom = (e: Event) => (e.target as Element | null)?.closest?.('a') ?? null
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = linkFrom(e)
      if (!a || a.target || a.hasAttribute('download')) return
      const href = a.getAttribute('href')
      if (!href) return
      if (href === '#') { e.preventDefault(); return }
      if (href.startsWith('#')) {
        const el = elementForHash(href)
        if (!el) return
        e.preventDefault()
        scrollToElement(el)
        history.replaceState(history.state, '', href)
        return
      }
      if (!href.startsWith('/') || href.startsWith('//')) return
      e.preventDefault()
      navigate(href)
    }
    // Start fetching a page as soon as someone points at its link, so it is there by the click.
    function onPoint(e: Event) {
      const href = linkFrom(e)?.getAttribute('href')
      if (href?.startsWith('/') && !href.startsWith('//')) preloadPage(href)
    }
    document.addEventListener('click', onClick)
    document.addEventListener('pointerover', onPoint, { passive: true })
    document.addEventListener('focusin', onPoint)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('pointerover', onPoint)
      document.removeEventListener('focusin', onPoint)
    }
  }, [navigate])

  return (
<div style={{ color: "#0F1B2D", width: "100%" }}>
<div style={{ background: "#0A2A5E", color: "#DCE6F5", fontSize: "13px" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 24px", display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "center", justifyContent: "space-between" }}>
<span>Volunteer-run community guide · Not an official website of the Municipality of Lumban</span>
<div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
<a href="#" aria-current="true" style={{ color: "#FFFFFF", fontWeight: "700", textDecoration: "none" }}>English</a>
<a href="#" title="Filipino translation coming soon" style={{ color: "#DCE6F5", textDecoration: "none" }}>Filipino</a>
</div>
</div>
</div>
{/* The shadow covers the hairline gap that display scaling can leave above a stuck header. */}
<header ref={header} style={{ boxShadow: "0 -1px 0 #FFFFFF", position: "sticky", top: "0", zIndex: "40", background: "#FFFFFF", borderBottom: "1px solid #E3E9F2" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "14px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 32px", justifyContent: "space-between" }}>
<a href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none", color: "#0F1B2D" }}>
<span style={{ color: "#0B3F8F" }}><LogoMark size={44} /></span>
<span style={{ display: "flex", flexDirection: "column", lineHeight: "1.15" }}>
<span style={{ fontWeight: "800", fontSize: "21px", letterSpacing: "-0.03em", color: "#0B3F8F" }}>BetterLumban</span>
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
<Suspense fallback={<div style={{ minHeight: "100vh" }} />}><Outlet /></Suspense>
</div>
  )
}
