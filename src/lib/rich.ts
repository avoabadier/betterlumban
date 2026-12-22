import { createElement, Fragment, type ReactNode } from 'react'
import { fill, t } from './i18n'

/** t() for text with links or bold words in it: rich('Read the <a>source</a>', { a: (s) => <a href="…">{s}</a> }). */
export function rich(text: string, values: Record<string, string | number | ((inner: string) => ReactNode)>): ReactNode {
  const plain = Object.fromEntries(Object.entries(values).filter(([, v]) => typeof v !== 'function')) as Record<string, string | number>
  // Splitting on "<tag>inner</tag>" gives [text, tag, inner, text, tag, inner, text].
  const parts = t(text).split(/<(\w+)>(.*?)<\/\1>/)
  return parts.map((part, i) => {
    if (i % 3 === 1) return null
    const inner = fill(part, plain)
    if (i % 3 === 0) return inner
    const wrap = values[parts[i - 1]]
    return createElement(Fragment, { key: i }, typeof wrap === 'function' ? wrap(inner) : inner)
  })
}
