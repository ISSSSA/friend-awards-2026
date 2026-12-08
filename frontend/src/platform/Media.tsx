import type { Nominee } from './types'

export function NomineeMedia({ nominee }: { nominee: Nominee }) {
  return nominee.kind === 'video' ? (
    <video
      className="nominee-media"
      aria-label={nominee.title}
      controls
      playsInline
      preload="none"
      poster={nominee.poster_url ?? undefined}
      src={nominee.media_url}
    />
  ) : (
    <img
      className="nominee-media"
      src={nominee.media_url}
      alt={nominee.title}
      loading="lazy"
    />
  )
}

export function CategoryIcon({ url }: { url: string | null }) {
  if (url)
    return (
      <img
        className="category-icon category-icon--art"
        src={url}
        alt=""
        width="68"
        height="68"
      />
    )
  return (
    <span
      className="category-icon category-icon--placeholder"
      aria-hidden="true"
    >
      ✦
    </span>
  )
}
