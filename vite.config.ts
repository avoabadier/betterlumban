import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { authorName, kindOf, records, shortNumber, titleOf } from './src/lib/legislation.ts'

/** The home page shows only the newest four records, so it gets those instead of the whole catalog. */
function latestRecords(): Plugin {
  const id = 'virtual:latest-records'
  return {
    name: 'latest-records',
    resolveId: (source) => (source === id ? '\0' + id : undefined),
    load(resolved) {
      if (resolved !== '\0' + id) return
      const latest = records.slice(0, 4).map((r) => ({
        id: r.municipal_record_id, number: r.number, shortNumber: shortNumber(r), kind: kindOf(r),
        title: titleOf(r), approvedOn: r.approved_on, authors: r.authors.map(authorName).join(', '),
      }))
      return `export const total = ${records.length}\nexport const latest = ${JSON.stringify(latest)}`
    },
  }
}

/**
 * Content Security Policy: the browser runs only this site's own scripts and styles, and talks only
 * to the map server. Added to the built pages, because the dev server needs inline scripts.
 */
const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://tiles.openfreemap.org",
  "worker-src 'self' blob:", // MapLibre starts its worker from a blob
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), latestRecords(), contentSecurityPolicy()],
  build: { assetsInlineLimit: 0 }, // The policy above does not allow inlined (data:) fonts.
})
