import { lazy, type ComponentType } from 'react'
import { matchPath } from 'react-router-dom'

const RELOADED = 'reloaded-for-new-version'

/**
 * Each page is its own download. After a new version goes live, a tab left open asks for files
 * that no longer exist: reload it once to pick up the new version.
 */
function page(path: string, load: () => Promise<{ default: ComponentType }>) {
  const Page = lazy(() => load().then((m) => {
    sessionStorage.removeItem(RELOADED)
    return m
  }, (error) => {
    if (sessionStorage.getItem(RELOADED)) throw error
    sessionStorage.setItem(RELOADED, '1')
    location.reload()
    return new Promise<never>(() => {})
  }))
  return { path, load, Page }
}

export const routes = [
  page('/', () => import('./pages/Home')),
  page('/services', () => import('./pages/Services')),
  page('/services/:id', () => import('./pages/ServiceGuide')),
  page('/government', () => import('./pages/Government')),
  page('/ordinances', () => import('./pages/Ordinances')),
  page('/transparency', () => import('./pages/Transparency')),
  page('/about', () => import('./pages/About')),
  page('/site-info', () => import('./pages/SiteInfo')),
  page('*', () => import('./pages/NotFound')),
]

/** Fetch the code for an internal link ahead of the click. */
export function preloadPage(href: string) {
  const pathname = href.split(/[?#]/)[0]
  routes.find((r) => matchPath(r.path, pathname))?.load().catch(() => {}) // The click itself will report it.
}
