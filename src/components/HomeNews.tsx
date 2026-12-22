import { useState } from 'react'
import { news, type NewsUpdate } from '../lib/news'
import { fmtDate } from '../lib/format'
import { t } from '../lib/i18n'
import { newsCredit, newsPhoto, newsSrcSet } from '../lib/photos'
import SectionHead from './SectionHead'

const SIDE = 3
/** The grid is four across, so posts are added in fours. */
const GRID_FIRST = 4
const GRID_STEP = 8
/** Today in Lumban as YYYY-MM-DD, whatever the visitor's own time zone. */
const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

const titleOf = (n: NewsUpdate) => t(n.display_headline || n.headline)

/** `sizes` is the width the photo is shown at, so small slots download the small file. */
function Photo({ post, sizes }: { post: NewsUpdate; sizes: string }) {
  const photo = newsPhoto(post.municipal_news_id)
  if (!photo) return null // A few posts have no working image at the source: show the text alone.
  return <img className="story-photo" src={photo.src} srcSet={newsSrcSet(photo)} sizes={sizes} alt="" loading="lazy" decoding="async" style={{ objectPosition: photo.position }} />
}

function Meta({ post }: { post: NewsUpdate }) {
  const deadline = post.registration_deadline
  return (
    <span className="story-meta">
      {post.category ? <><strong>{t(post.category)}</strong> · </> : null}
      {fmtDate(post.published_on)}
      {deadline ? (deadline < TODAY ? ' · ' + t('Registration closed') : ' · ' + t('Register by {date}', { date: fmtDate(deadline) })) : null}
    </span>
  )
}

export default function HomeNews() {
  const [shown, setShown] = useState(GRID_FIRST)
  const lead = news[0]
  if (!lead) return null
  const side = news.slice(1, 1 + SIDE)
  const rest = news.slice(1 + SIDE)
  const left = rest.length - shown

  return (
    <section id="news" aria-labelledby="newsTitle" className="sec">
      <div className="sec-inner">
        <div className="reveal" data-rv="newsHead">
          <SectionHead id="newsTitle" title={t('News and updates')} href="https://www.lumbanlaguna.com" link={t('Municipal website')}>
            {t('Announcements from the Municipality of Lumban, with headlines shortened by us. Each one opens the official post.')}
          </SectionHead>
        </div>

        <div className="news-top reveal" data-rv="newsLead">
          <a className="story news-lead" href={lead.source_url}>
            <Photo post={lead} sizes="(max-width: 1040px) 100vw, 660px" />
            <span className="story-text">
              <Meta post={lead} />
              <h3>{titleOf(lead)}</h3>
              {lead.summary ? <span className="story-summary">{t(lead.summary)}</span> : null}
            </span>
          </a>
          <div className="news-side">
            {side.map((n) => (
              <a className="story" key={n.municipal_news_id} href={n.source_url}>
                <Photo post={n} sizes="240px" />
                <span className="story-text">
                  <Meta post={n} />
                  <h3>{titleOf(n)}</h3>
                  {n.summary && !newsPhoto(n.municipal_news_id) ? <span className="story-summary">{t(n.summary)}</span> : null}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="news-grid grid-4 reveal" data-rv="newsList">
          {rest.slice(0, shown).map((n) => (
            <a className="story" key={n.municipal_news_id} href={n.source_url}>
              <Photo post={n} sizes="(max-width: 900px) 50vw, 270px" />
              <span className="story-text"><Meta post={n} /><h3>{titleOf(n)}</h3></span>
            </a>
          ))}
        </div>

        <div className="news-foot">
          {left > 0 ? <button type="button" className="solid-btn" onClick={() => setShown((s) => s + GRID_STEP)}>{t('Show {n} more', { n: Math.min(GRID_STEP, left) })}</button> : null}
          <p className="fine">
            {t('{n} posts from {first} to {last}, checked {date}.', { n: news.length, first: fmtDate(news[news.length - 1].published_on), last: fmtDate(lead.published_on), date: fmtDate(lead.checked_on) })}
            {newsCredit ? ' ' + t('Photos: {names}, from each linked post.', { names: newsCredit }) : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
