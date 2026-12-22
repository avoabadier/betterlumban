import photosJson from '../../data/photos.json'

/** Photos from the municipal website. Files are in public/photos/news and public/photos/officials. */
export type Photo = {
  src: string
  credit: string
  /** Page the photo appears on, and the original file. */
  source_url: string
  image_url: string
  checked_on: string
  /** CSS object-position, when the default centre crop would cut off a face. */
  position?: string
}

type PhotoFile = {
  news: ({ municipal_news_id: number } & Photo)[]
  officials: ({ name: string } & Photo)[]
}

const photos = photosJson as PhotoFile
const byPost = new Map(photos.news.map((p) => [p.municipal_news_id, p]))
const byOfficial = new Map(photos.officials.map((p) => [p.name, p]))

export const newsPhoto = (id: number): Photo | undefined => byPost.get(id)
export const officialPhoto = (name: string): Photo | undefined => byOfficial.get(name)

/** Every photo also has a 480px copy (name-480.webp), so small slots and phones download less. */
const srcSet = (p: Photo, width: number) => `${p.src.replace('.webp', '-480.webp')} 480w, ${p.src} ${width}w`
export const newsSrcSet = (p: Photo) => srcSet(p, 960)
export const officialSrcSet = (p: Photo) => srcSet(p, 800)

const listCredits = (items: Photo[]) => [...new Set(items.map((p) => p.credit.replace(/^Photo:\s*/, '')))].join(', ')
export const newsCredit = listCredits(photos.news)
export const officialsCredit = listCredits(photos.officials)
