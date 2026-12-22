import { useEffect, useRef } from 'react'

declare module 'react' {
  // Wait before a .reveal or .rise block starts moving (index.css).
  interface CSSProperties { '--delay'?: string }
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth-scroll a block to just under the sticky header (scroll-margin-top in index.css). */
export function scrollToElement(el: HTMLElement) {
  el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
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
