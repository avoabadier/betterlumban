import type { ReactNode } from 'react'

export const Arrow = () => (
  <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

/** Section title and lead line on the left, one link on the right. */
export default function SectionHead({ id, title, children, href, link }: { id?: string; title: string; children: ReactNode; href: string; link: string }) {
  return (
    <div className="sec-head">
      <div>
        <h2 id={id}>{title}</h2>
        <p>{children}</p>
      </div>
      <a className="more-link row" href={href}>{link}<Arrow /></a>
    </div>
  )
}
