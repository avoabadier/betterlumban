/** Municipal announcements (checked 2026-12-22). */
import newsJson from '../../data/news-updates.json'

export type NewsUpdate = {
  municipal_news_id: number; headline: string; headline_as_listed: string; published_on: string
  source_publisher: string; source_url: string; checked_on: string
  display_headline?: string; summary?: string; category?: string; registration_deadline?: string
  /** Set when the municipality posted the same announcement twice. */
  duplicate_of?: number
}

/** Newest first by published_on, then by municipal_news_id (brief). */
export const news = (newsJson as NewsUpdate[]).filter((n) => !n.duplicate_of).sort((a, b) =>
  b.published_on.localeCompare(a.published_on) || b.municipal_news_id - a.municipal_news_id)
