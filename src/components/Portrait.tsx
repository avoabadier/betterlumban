import type { Official } from '../lib/data'
import { initials, isElected, splitName } from '../lib/people'
import { officialPhoto } from '../lib/photos'

/** An official's photo, or their initials when no photo is on file. */
export function Portrait({ official, eager = false }: { official: Official; eager?: boolean }) {
  const photo = officialPhoto(official.name)
  if (!photo) return <div className="portrait portrait-empty" aria-hidden="true">{initials(official.name)}</div>
  const { given, surname } = splitName(official.name)
  return (
    <img
      className="portrait" src={photo.src} alt={`${given} ${surname}, ${official.role}`}
      loading={eager ? 'eager' : 'lazy'} style={{ objectPosition: photo.position }}
    />
  )
}

/** Given names small, surname large. */
export function PersonName({ official, as: Tag = 'h3' }: { official: Official; as?: 'h2' | 'h3' }) {
  const { given, surname } = splitName(official.name)
  return (
    <Tag className="person-name">
      <span>{isElected(official) ? 'Hon. ' : ''}{given}{' '}</span>
      <span className="surname">{surname}</span>
    </Tag>
  )
}
