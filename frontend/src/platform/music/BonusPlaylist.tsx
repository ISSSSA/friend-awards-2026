import type { BonusTrack } from './bonusTracks'

export function BonusPlaylist({
  tracks,
  selected,
  error,
  onRetry,
  onSelect,
}: {
  tracks?: BonusTrack[]
  selected?: string
  error?: string
  onRetry: () => void
  onSelect: (track: BonusTrack) => void
}) {
  return (
    <div
      className="music-dock__bonus"
      role="group"
      aria-label="Секретный плейлист"
    >
      {error ? (
        <>
          <p role="status">{error}</p>
          <button type="button" className="music-dock__track" onClick={onRetry}>
            <span>Повторить загрузку</span>
          </button>
        </>
      ) : tracks === undefined ? (
        <p role="status">Загружаем треки…</p>
      ) : tracks.length === 0 ? (
        <p role="status">В секретном плейлисте пока нет треков.</p>
      ) : null}
      {tracks?.map((track) => (
        <button
          type="button"
          key={track.version}
          className="music-dock__track"
          aria-pressed={track.version === selected}
          onClick={() => onSelect(track)}
        >
          <span>{track.title}</span>
        </button>
      ))}
    </div>
  )
}
