import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { authorName, dateOf, kindOf, records, shortNumber, titleOf } from './src/lib/legislation.ts'
import { documentTitle, PAGES, type PageMeta } from './src/lib/page-meta.ts'
import services from './data/charter-services.json' with { type: 'json' }
import guides from './data/service-guides.json' with { type: 'json' }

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
        title: titleOf(r), approvedOn: dateOf(r), authors: r.authors.map(authorName).join(', '),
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

/** The site's public address, for link previews and the sitemap. Set it on the host, e.g. https://example.org */
const SITE_URL = (process.env.SITE_URL ?? '').replace(/\/+$/, '')

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/**
 * Write an HTML file for every address, each with its own title and description, so shared links and
 * search results name the page and hosts answer 200. Any other address gets 404.html.
 */
function pageFiles(): Plugin {
  const pages: Record<string, PageMeta> = { ...PAGES }
  for (const s of services) {
    const title = guides.find((g) => g.charter_index_number === s.index_number)?.title ?? s.title
    pages[`/services/${s.index_number}`] = {
      title, description: `${title} in Lumban, Laguna${s.office ? `, through the ${s.office}` : ''}. From the Citizen’s Charter, page ${s.listed_pdf_page}.`,
    }
  }
  return {
    name: 'page-files',
    apply: 'build',
    writeBundle({ dir }) {
      const write = (file: string, text: string) => {
        const path = join(dir!, file)
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, text)
      }
      const template = readFileSync(join(dir!, 'index.html'), 'utf8')
      const render = (meta: PageMeta, extra: string[]) => {
        const title = escapeHtml(documentTitle(meta.title))
        const description = escapeHtml(meta.description)
        return template
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/<meta name="description"[^>]*>/, () => [
            `<meta name="description" content="${description}" />`,
            `<meta property="og:title" content="${title}" />`,
            `<meta property="og:description" content="${description}" />`,
            ...extra,
          ].join('\n    '))
      }
      for (const [path, meta] of Object.entries(pages)) {
        write(path === '/' ? 'index.html' : `${path.slice(1)}.html`, render(meta, [
          '<meta property="og:site_name" content="BetterLumban" />',
          '<meta property="og:type" content="website" />',
          ...(SITE_URL ? [
            `<link rel="canonical" href="${SITE_URL}${path}" />`,
            `<meta property="og:url" content="${SITE_URL}${path}" />`,
            `<meta property="og:image" content="${SITE_URL}/share.jpg" />`,
            '<meta property="og:image:alt" content="BetterLumban, over a photo of Lake Caliraya" />',
            '<meta name="twitter:card" content="summary_large_image" />',
          ] : []),
        ]))
      }
      write('404.html', render({ title: 'Page not found', description: PAGES['/'].description }, ['<meta name="robots" content="noindex" />']))
      // Not JavaScript, so Vite does not list them: the font and the map boundaries.
      const extra = [
        ['Plus Jakarta Sans (OFL-1.1)', 'node_modules/@fontsource-variable/plus-jakarta-sans/LICENSE'],
        ['Barangay and municipal boundaries: philippines-json-maps (MIT)', 'data/lumban-boundary.LICENSE.txt'],
      ].map(([name, file]) => `\n## ${name}\n\n${readFileSync(file, 'utf8')}`)
      write('licenses.txt', readFileSync(join(dir!, 'licenses.txt'), 'utf8') + extra.join(''))
      write('robots.txt', `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`)
      if (SITE_URL) {
        const urls = Object.keys(pages).map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')
        write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), latestRecords(), contentSecurityPolicy(), pageFiles()],
  build: {
    assetsInlineLimit: 0, // The policy above does not allow inlined (data:) fonts.
    license: { fileName: 'licenses.txt' }, // Notices for the open-source code in the bundle, linked from /site-info.
  },
})
