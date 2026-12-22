/** Browser-tab titles and the descriptions that search engines and shared links show. Also used by vite.config.ts. */
export type PageMeta = { title: string; description: string }

const SITE = 'BetterLumban'

export const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'Lumban services, offices and public records',
    description: 'An independent community guide to services, offices and public records in Lumban, Laguna. Not a website of the Municipality of Lumban.',
  },
  '/services': {
    title: 'Services',
    description: 'Every service in the Lumban Citizen’s Charter, with the office in charge, the page to read, and step-by-step guides to common ones.',
  },
  '/government': {
    title: 'Government',
    description: 'Lumban’s mayor, vice mayor, councilors and barangays, with office numbers and emergency hotlines.',
  },
  '/ordinances': {
    title: 'Ordinances and resolutions',
    description: 'Search the ordinances and resolutions of the Sangguniang Bayan of Lumban since 2024, with links to the official records.',
  },
  '/transparency': {
    title: 'Transparency',
    description: 'Lumban’s budget, national projects in town and municipal contracts, with links to the sources.',
  },
  '/about': {
    title: 'About',
    description: 'What BetterLumban is, where its information comes from and how to report a mistake.',
  },
  '/site-info': {
    title: 'Privacy, licenses and accessibility',
    description: 'What BetterLumban collects, how you can reuse its content, photo credits and accessibility.',
  },
}

export const metaFor = (pathname: string): PageMeta | undefined => PAGES[pathname.replace(/(?<=.)\/$/, '')]
export const documentTitle = (title?: string) => (title ? `${title} | ${SITE}` : SITE)
