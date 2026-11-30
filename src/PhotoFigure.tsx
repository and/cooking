import type { Photo } from './data/types'

/** A photo with its credit. Draws nothing when there's no photo, so recipes without one look as before. */
export function PhotoFigure({ photo, caption }: { photo?: Photo; caption?: string }) {
  if (!photo) return null
  return (
    <figure className="photo">
      <img src={`${import.meta.env.BASE_URL}photos/${photo.src}`} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
      <figcaption>{caption ? `${caption}. ` : ''}Photo: {photo.credit}</figcaption>
    </figure>
  )
}
