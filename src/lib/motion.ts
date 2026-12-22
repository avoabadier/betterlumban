import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect, useRef } from 'react'

declare module 'react' {
  // Wait before a .reveal or .rise block starts moving (index.css).
  interface CSSProperties { '--delay'?: string }
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

/**
 * Glide after each turn of the mouse wheel. Lenis eases the browser's real scroll position instead
 * of moving the page in a transformed box, so CSS sticky keeps working. Touch, keyboard and the
 * scrollbar stay native, and the glide is off when reduced motion is on.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    const instance = lenis = new Lenis({ autoRaf: true, lerp: 0.08 }) // Lower lerp, longer glide.
    return () => { instance.destroy(); lenis = null }
  }, [])
}

/** Glide to a block, stopping just under the sticky header (scroll-margin-top in index.css). */
export function scrollToElement(el: HTMLElement) {
  if (lenis) {
    lenis.resize() // The page may just have changed height.
    lenis.scrollTo(el, { duration: 1 })
  } else el.scrollIntoView()
}

/** Jump to a block, or to the top, and drop any glide still running from the page before. */
export function jumpTo(el: HTMLElement | null) {
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(el ?? 0, { immediate: true, force: true })
  } else if (el) el.scrollIntoView()
  else window.scrollTo(0, 0)
}

/** The element a "#anchor" points at, or null when there is none or the hash is malformed. */
export function elementForHash(hash: string): HTMLElement | null {
  try { return document.getElementById(decodeURIComponent(hash.slice(1))) } catch { return null }
}

/**
 * Scroll fade-in for every element with class="reveal" and data-rv="key"; blocks that share a key
 * appear together. The hidden and shown states are in index.css. This only marks a block with
 * data-in the first time it is seen, so scrolling never makes React render the page again.
 */
export function useReveal() {
  const io = useRef<IntersectionObserver | null>(null)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue
        const key = (en.target as HTMLElement).dataset.rv
        document.querySelectorAll<HTMLElement>(`[data-rv="${key}"]`).forEach((el) => {
          observer.unobserve(el)
          el.dataset.in = ''
        })
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    io.current = observer
    return () => observer.disconnect()
  }, [])
  // After every render, so blocks that appear later are watched too.
  useEffect(() => {
    document.querySelectorAll('[data-rv]:not([data-in])').forEach((el) => io.current?.observe(el))
  })
}
