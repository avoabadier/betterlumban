import { useState } from 'react'
import { news, type NewsUpdate } from '../lib/data'
import { fmtDate } from '../lib/format'
import type { Rv } from '../lib/motion'
import { newsCredit, newsPhoto } from '../lib/photos'
import SectionHead from './SectionHead'

const SIDE = 3
/** The grid is four across, so posts are added in fours. */
const GRID_FIRST = 4
const GRID_STEP = 8
const TODAY = new Date().toISOString().slice(0, 10)

const titleOf = (n: NewsUpdate) => n.display_headline || n.headline

function Photo({ post }: { post: NewsUpdate }) {
  const photo = newsPhoto(post.municipal_news_id)
  if (!photo) return null // A few posts have no working image at the source: show the text alone.
  return <img className="story-photo" src={photo.src} alt="" loading="lazy" style={{ objectPosition: photo.position }} />
}

function Meta({ post }: { post: NewsUpdate }) {
  const deadline = post.registration_deadline
  return (
    <span className="story-meta">
      {post.category ? <><strong>{post.category}</strong> · </> : null}
      {fmtDate(post.published_on)}
      {deadline ? (deadline < TODAY ? ' · Registration closed' : ` · Register by ${fmtDate(deadline)}`) : null}
    </span>
  )
}

export default function HomeNews({ rv }: { rv: Rv }) {
  const [shown, setShown] = useState(GRID_FIRST)
  const lead = news[0]
  if (!lead) return null
  const side = news.slice(1, 1 + SIDE)
  const rest = news.slice(1 + SIDE)
  const left = rest.length - shown
  const reveal = (key: string) => ({ 'data-rv': key, style: { opacity: rv[key].o, transform: `translateY(${rv[key].y}px)` } })

  return (
    <section id="news" aria-labelledby="newsTitle" className="sec">
      <div className="sec-inner">
        <div className="reveal" {...reveal('newsHead')}>
          <SectionHead id="newsTitle" title="News and updates" href="https://www.lumbanlaguna.com" link="Municipal website">
            Announcements from the Municipality of Lumban. Each one opens the official post.
          </SectionHead>
        </div>

        <div className="news-top reveal" {...reveal('newsLead')}>
          <a className="story news-lead" href={lead.source_url}>
            <Photo post={lead} />
            <span className="story-text">
              <Meta post={lead} />
              <h3>{titleOf(lead)}</h3>
              {lead.summary ? <span className="story-summary">{lead.summary}</span> : null}
            </span>
          </a>
          <div className="news-side">
            {side.map((n) => (
              <a className="story" key={n.municipal_news_id} href={n.source_url}>
                <Photo post={n} />
                <span className="story-text">
                  <Meta post={n} />
                  <h3>{titleOf(n)}</h3>
                  {n.summary && !newsPhoto(n.municipal_news_id) ? <span className="story-summary">{n.summary}</span> : null}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="news-grid grid-4 reveal" {...reveal('newsList')}>
          {rest.slice(0, shown).map((n) => (
            <a className="story" key={n.municipal_news_id} href={n.source_url}>
              <Photo post={n} />
              <span className="story-text"><Meta post={n} /><h3>{titleOf(n)}</h3></span>
            </a>
          ))}
        </div>

        <div className="news-foot">
          {left > 0 ? <button type="button" className="solid-btn" onClick={() => setShown((s) => s + GRID_STEP)}>Show {Math.min(GRID_STEP, left)} more</button> : null}
          <p className="fine">
            {news.length} posts from {fmtDate(news[news.length - 1].published_on)} to {fmtDate(lead.published_on)}, checked {fmtDate(lead.checked_on)}.
            {newsCredit ? ` Photos: ${newsCredit}, from each linked post.` : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
