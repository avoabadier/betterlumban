import { useEffect, useRef, useState, type FormEvent } from 'react'

type Hotline = { name: string; phones: { number: string; tel: string }[] }
type Props = {
  popular: { label: string; href: string }[]
  hotlines: Hotline[]
  checkedOn: string
  onSearch: (e: FormEvent<HTMLFormElement>) => void
}

/**
 * Home hero: "Lumban" standing behind the hills of Lake Caliraya.
 * The photo is drawn twice with the wordmark in between: the full picture at the back, then
 * lake-caliraya-land.webp, the same picture with the sky cut out. To change the photo, replace
 * both files with a matching pair (same width, land file cropped from the top).
 *
 * Opening: nothing moves until both pictures are decoded, so the wordmark can never be seen in
 * front of the hills. Then the photo fades in and the wordmark rises from behind them.
 */
export default function HomeHero({ popular, hotlines, checkedOn, onSearch }: Props) {
  const photo = useRef<HTMLImageElement>(null)
  const land = useRef<HTMLImageElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    const show = () => { if (live) setReady(true) }
    // A picture that fails to load must not keep the hero hidden.
    Promise.allSettled([photo.current?.decode(), land.current?.decode()]).then(show)
    return () => { live = false }
  }, [])

  return (
    <div className="hero">
      <section aria-label="Welcome" className="hero-stage">
        <div className={ready ? 'hero-scene is-ready' : 'hero-scene'}>
          <img ref={photo} className="hero-photo" src="/photos/lake-caliraya-hero.webp" width={1920} height={1440} fetchPriority="high" alt="Lake Caliraya in Lumban, with wooded hills behind it" />
          <div aria-hidden="true" className="hero-sky"></div>
          <div className="hero-rise"><h1 className="hero-word">Lumban</h1></div>
          <img ref={land} className="hero-land" src="/photos/lake-caliraya-land.webp" width={1920} height={1000} fetchPriority="high" alt="" />
          <div aria-hidden="true" className="hero-water"></div>
        </div>
        <div className="hero-lower">
          <p className="hero-mission">Town services, offices and public records, made clear. Written by volunteers, always pointing back to official sources.</p>
          <div className="hero-find">
            <form role="search" onSubmit={onSearch} className="hero-search">
              <label htmlFor="homeSearch" className="sr-only">Search services</label>
              <input id="homeSearch" name="q" type="search" placeholder="Try: business permit" />
              <button type="submit">Search</button>
            </form>
            <div className="hero-popular">
              <span>Popular</span>
              {popular.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}
            </div>
          </div>
          <p className="hero-credit">Lake Caliraya. Photo: Judgefloro, CC0, via Wikimedia Commons</p>
        </div>
      </section>
      <section id="emergency" aria-label="Emergency hotlines" className="hero-hotlines">
        <div>
          <p><strong>Emergency hotlines</strong><span>Checked {checkedOn}</span></p>
          {hotlines.flatMap((h) => h.phones.map((p) => (
            <a key={h.name + p.number} href={p.tel} aria-label={`Call ${h.name} at ${p.number}`}>
              <span>{h.name}</span><b>{p.number}</b>
            </a>
          )))}
          <a href="/government#contacts" className="hero-all">All hotlines</a>
        </div>
      </section>
    </div>
  )
}
