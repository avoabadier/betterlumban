import type { Official } from '../lib/data'
import { t } from '../lib/i18n'
import { initials, isElected, splitName } from '../lib/people'
import { officialPhoto, officialSrcSet } from '../lib/photos'

/** An official's photo, or their initials when no photo is on file. `sizes` is the width it is shown at. */
export function Portrait({ official, sizes = '(max-width: 900px) 50vw, 280px', eager = false }: { official: Official; sizes?: string; eager?: boolean }) {
  const photo = officialPhoto(official.name)
  if (!photo) return <div className="portrait portrait-empty" aria-hidden="true">{initials(official.name)}</div>
  const { given, surname } = splitName(official.name)
  return (
    <img
      className="portrait" src={photo.src} srcSet={officialSrcSet(photo)} sizes={sizes} alt={`${given} ${surname}, ${t(official.role)}`}
      loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: photo.position }}
    />
  )
}

/** Given names small, surname large. */
export function PersonName({ official, as: Tag = 'h3' }: { official: Official; as?: 'h2' | 'h3' }) {
  const { given, surname } = splitName(official.name)
  return (
    <Tag className="person-name">
      <span>{isElected(official) ? t('Hon.') + ' ' : ''}{given}{' '}</span>
      <span className="surname">{surname}</span>
    </Tag>
  )
}
