import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/motion'
import { t, to } from '../lib/i18n'
import { barangays, censusYear, ruralCount, totalPopulation, urbanCount } from '../lib/data'

const COUNT_MS = 1400
const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3)

const peak = Math.max(...barangays.map((b) => b.population))
const bars = [...barangays].sort((a, b) => b.population - a.population)
  .map((b) => ({ ...b, share: Math.round((b.population / peak) * 100) }))

/** Lumban in numbers: counts up when 12% visible, and starts over after it has been fully out of view. */
export default function HomeNumbers() {
  const section = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reducedMotion()) { setShown(true); setProgress(1); return }
    let raf = 0
    let running = false
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) {
        cancelAnimationFrame(raf)
        running = false
        setShown(false)
        setProgress(0)
      } else if (en.intersectionRatio >= 0.12 && !running) {
        running = true
        setShown(true)
        const start = performance.now() + 120
        const step = (now: number) => {
          const p = Math.max(0, Math.min(1, (now - start) / COUNT_MS))
          setProgress(p)
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      }
    }, { threshold: [0, 0.12] })
    if (section.current) io.observe(section.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  const all = ease(progress / 0.75)
  const barAt = (i: number) => ease((progress - i * 0.02) / 0.68)

  return (
<section id="glance" ref={section} className={shown ? 'numbers-in' : undefined} style={{ borderTop: "1px solid #E3E9F2" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 24px 80px", display: "flex", flexDirection: "column", gap: "32px" }}>
<div className="reveal" data-rv="glHead" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<h2 style={{ margin: "0", fontSize: "38px", fontWeight: "700", letterSpacing: "-0.025em" }}>{t('Lumban in numbers')}</h2>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
<div className="rise" style={{ padding: "22px", borderRadius: "12px", background: "#0B3F8F", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#DCE6F5" }}>{t('Population')}</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(totalPopulation * all).toLocaleString('en-US')}</span><span style={{ fontSize: "12px", color: "#DCE6F5" }}>{t('{year} census · PSA', { year: censusYear })}</span></div>
<div className="rise" style={{ '--delay': "110ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{t('Barangays')}</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{Math.round(barangays.length * all)}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>{t('PSGC listing')}</span></div>
<div className="rise" style={{ '--delay': "220ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{t('Urban barangays')}</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{urbanCount}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>{t('PSA classification')}</span></div>
<div className="rise" style={{ '--delay': "330ms", padding: "22px", borderRadius: "12px", background: "#EEF4FD", display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "13px", color: "#4A5A70" }}>{t('Rural barangays')}</span><span style={{ fontSize: "40px", fontWeight: "700", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: "#0B3F8F" }}>{ruralCount}</span><span style={{ fontSize: "12px", color: "#4A5A70" }}>{t('PSA classification')}</span></div>
</div>
<div className="rise" style={{ '--delay': "440ms", border: "1px solid #E3E9F2", borderRadius: "14px", padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px 24px", alignItems: "baseline" }}>
<h3 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>{t('Population by barangay')}</h3>
<span style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "baseline" }}><span style={{ fontSize: "12px", color: "#4A5A70" }}>{t('{year} census · PSA', { year: censusYear })}</span><a href={barangays[0]?.source_url} style={{ fontSize: "13px", fontWeight: "700", textDecoration: "none" }}>{t('View PSA source')}</a></span>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "12px 56px" }}>
{bars.map((b, i) => (
<a key={b.name} href={to('/government#barangays')} style={{ display: "grid", gridTemplateColumns: "170px minmax(0, 1fr) 52px", gap: "14px", alignItems: "center", fontSize: "14px", color: "#0F1B2D", textDecoration: "none" }}>
<span style={{ fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.name}</span>
<span style={{ height: "6px", borderRadius: "3px", background: "#EEF4FD", overflow: "hidden" }}><span className="bar" style={{ display: "block", height: "6px", borderRadius: "3px", background: "#0B4FB3", transform: `translateX(${b.share * barAt(i) - 100}%)` }}></span></span>
<span style={{ textAlign: "right", color: "#4A5A70", fontVariantNumeric: "tabular-nums" }}>{Math.round(b.population * barAt(i)).toLocaleString('en-US')}</span>
</a>
))}
</div>
</div>
</div>
</section>
  )
}
