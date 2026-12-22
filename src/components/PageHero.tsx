import type { ReactNode } from 'react'
import { t, to } from '../lib/i18n'

export type HeadTab = { id: string; label: string; figure: string; note: string; selected: boolean; pick: () => void }

/** Solid blue page heading, with an optional side block and a row of tabs that opens into the page. */
export default function PageHero({ crumb, title, lead, aside, tabs, tabsLabel }: {
  crumb: string; title: string; lead: string; aside?: ReactNode; tabs: HeadTab[]; tabsLabel: string
}) {
  return (
    <section className="page-hero">
      <div className="page-hero-inner">
        <div className="page-hero-top">
          <div className="page-hero-text">
            <nav aria-label={t('Breadcrumb')}><a href={to('/')}>{t('Home')}</a> <span aria-hidden="true">/</span> {crumb}</nav>
            <h1>{title}</h1>
            <p>{lead}</p>
          </div>
          {aside}
        </div>
        <div className="head-tabs" role="group" aria-label={tabsLabel}>
          {tabs.map((tab) => (
            <button key={tab.id} type="button" aria-pressed={tab.selected} onClick={tab.pick}>
              <span className="head-tab-label">{tab.label}</span>
              <span className="head-tab-figure">{tab.figure}</span>
              <span className="head-tab-note">{tab.note}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
