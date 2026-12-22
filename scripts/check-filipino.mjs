/**
 * Lists English text on the site that has no Filipino wording in data/filipino.json, wording that
 * nothing uses any more, and wording whose {names} or <links> differ from the English.
 * Runs before every build as a reminder. Text without Filipino wording shows in English, so it only warns.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const json = (name) => JSON.parse(readFileSync(`data/${name}.json`, 'utf8'))
const needed = new Map()
const need = (where, ...texts) => { for (const text of texts) if (text && !needed.has(text)) needed.set(text, where) }

/* ---------- Text in the code: t('…'), rich('…'), plural(n, '…') and say(lang, '…') ---------- */

const TEXT_ARGUMENT = { t: 0, rich: 0, plural: 1, say: 1 }
/** Lists of English names that the pages translate only when they show them. */
const LISTS = new Set(['TOPICS', 'OTHER', 'MONEY', 'STATUS_NAMES', 'STATUSES', 'CATEGORY_NAMES', 'PAGES'])

function strings(node, found = []) {
  if (ts.isStringLiteralLike(node)) found.push(node.text)
  else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken) return found
  else if (ts.isElementAccessExpression(node)) return found
  else if (ts.isPropertyAssignment(node)) strings(node.initializer, found)
  else ts.forEachChild(node, (child) => { strings(child, found) })
  return found
}

function scan(file) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const visit = (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const text = node.arguments[TEXT_ARGUMENT[node.expression.text]]
      if (text) need(file, ...strings(text))
    }
    if (ts.isVariableDeclaration(node) && LISTS.has(node.name.getText()) && node.initializer) need(file, ...strings(node.initializer))
    ts.forEachChild(node, visit)
  }
  visit(source)
}
for (const file of readdirSync('src', { recursive: true })) if (/\.tsx?$/.test(file)) scan(join('src', file))
scan('vite.config.ts')

/* ---------- Text in the data ---------- */

need('kinds of record', 'Ordinance', 'Resolution', 'ordinance', 'resolution')
for (const g of json('service-guides')) {
  need('data/service-guides.json', g.title, g.category, g.eligibility, ...g.requirements.flatMap((r) => [r.item, r.where_to_get, r.when]),
    g.fees.label, ...(g.fees.components ?? []).map((c) => c.label), g.processing_time.note, ...g.steps, g.source_edition)
}
for (const c of json('contacts')) need('data/contacts.json', c.kind ? '' : c.office, c.hours, c.note)
for (const o of json('officials')) need('data/officials.json', o.role)
for (const b of json('barangays')) need('data/barangays.json', b.urban_rural)
for (const a of json('procurement-awards')) need('data/procurement-awards.json', /^Other /.test(a.classification_as_listed) ? '' : a.classification_as_listed)
for (const n of json('news-updates')) if (!n.duplicate_of) need('data/news-updates.json', n.display_headline || n.headline, n.summary, n.category)
for (const p of json('plain-titles')) need('data/plain-titles.json', p.plain_title)
for (const p of json('project-titles')) need('data/project-titles.json', p.plain_title)
for (const n of json('record-notes')) need('data/record-notes.json', n.note)
for (const p of json('programs-and-funding')) need('data/programs-and-funding.json', p.plain_title, p.plain_summary)

/* ---------- Compare ---------- */

const words = Object.assign({}, ...Object.values(json('filipino')))
const marks = (text) => (text.match(/\{\w+\}|<\/?\w+>/g) ?? []).sort().join(' ')
const missing = [...needed].filter(([text]) => !(text in words))
const unused = Object.keys(words).filter((text) => !needed.has(text))
const broken = Object.entries(words).filter(([text, filipino]) => marks(text) !== marks(filipino))

const list = (title, lines) => { if (lines.length) console.warn(`\n${title}\n${lines.map((l) => `  - ${l}`).join('\n')}`) }
list('No Filipino wording yet, shown in English:', missing.map(([text, where]) => `${JSON.stringify(text)} (${where})`))
list('Filipino wording that nothing uses:', unused.map((text) => JSON.stringify(text)))
list('Filipino wording with different {names} or <links>:', broken.map(([text]) => JSON.stringify(text)))
console.log(`Filipino: ${needed.size - missing.length} of ${needed.size} texts.`)
