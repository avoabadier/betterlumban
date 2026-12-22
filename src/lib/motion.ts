import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * GSAP ScrollSmoother (HANDOFF.md §4): smooth 1.2, effects on, smoothTouch 0.1,
 * header pinned with ScrollTrigger because CSS sticky stops working inside the
 * transformed content. Skipped when reduced motion is on.
 */
export function useSmoothScroll(pathname: string): MutableRefObject<ScrollSmoother | null> {
  const ref = useRef<ScrollSmoother | null>(null)
  useEffect(() => {
    if (reducedMotion()) return
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.2, effects: true, smoothTouch: 0.1,
    })
    ref.current = smoother
    const hdr = document.querySelector('header')
    const pin = hdr
      ? ScrollTrigger.create({ trigger: hdr, start: 'top top', endTrigger: '#smooth-content', end: 'bottom top', pin: true, pinSpacing: false })
      : null
    return () => { pin?.kill(); smoother.kill(); ref.current = null }
  }, [])
  // Content height changes with every route and filter: keep ScrollTrigger in step.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 120)
    const ro = new ResizeObserver(() => ScrollTrigger.refresh())
    const c = document.getElementById('smooth-content')
    if (c) ro.observe(c)
    return () => { clearTimeout(t); ro.disconnect() }
  }, [pathname])
  return ref
}

export type Rv = Record<string, { o: number; y: number }>

/**
 * Scroll fade-in for every element with data-rv="key". Blocks start 28px low
 * (36px for the home hero keys listed in `load`, which appear 300ms after load
 * instead of on scroll). Each block plays once.
 */
export function useReveal(load: string[] = [], heroRise = 36): Rv {
  const [on, setOn] = useState<Record<string, boolean>>({})
  const [all] = useState(() => reducedMotion() || typeof IntersectionObserver === 'undefined')
  const io = useRef<IntersectionObserver | null>(null)
  const loadKey = load.join(',')

  useEffect(() => {
    if (all) return
    const t = setTimeout(() => setOn((s) => ({ ...s, ...Object.fromEntries(load.map((k) => [k, true])) })), 300)
    io.current = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return
        io.current?.unobserve(en.target)
        const k = en.target.getAttribute('data-rv')
        if (k) setOn((s) => (s[k] ? s : { ...s, [k]: true }))
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 })
    return () => { clearTimeout(t); io.current?.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, loadKey])

  // Watch blocks that appear later too (tabs, filtered lists).
  useEffect(() => {
    if (all || !io.current) return
    document.querySelectorAll('[data-rv]').forEach((el) => {
      const k = el.getAttribute('data-rv')!
      if (!on[k] && !load.includes(k)) io.current!.observe(el)
    })
  })

  return new Proxy({} as Rv, {
    get: (_t, k: string) => {
      const shown = all || !!on[k]
      return { o: shown ? 1 : 0, y: shown ? 0 : load.includes(k) ? heroRise : 28 }
    },
  })
}

/** Scroll a block to just under the pinned header, with or without the smoother. */
export function scrollToElement(el: HTMLElement) {
  const smoother = ScrollSmoother.get()
  if (smoother) {
    ScrollTrigger.refresh() // The page may just have changed height.
    smoother.scrollTo(el, true, 'top 96px')
  } else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
}
