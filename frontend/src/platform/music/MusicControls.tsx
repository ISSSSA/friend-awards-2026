import type { Ref } from 'react'

type MusicControlsProps = {
  playing: boolean
  playlist: boolean
  screen: boolean
  bonus: boolean
  onTogglePlayback: () => void
  onSkip: (step: number) => void
  onTogglePlaylist: () => void
  onToggleScreen: () => void
  playRef: Ref<HTMLButtonElement>
}

export function MusicControls({
  playing,
  playlist,
  screen,
  bonus,
  onTogglePlayback,
  onSkip,
  onTogglePlaylist,
  onToggleScreen,
  playRef,
}: MusicControlsProps) {
  const playLabel = playing ? 'Пауза' : 'Воспроизвести'
  const screenLabel = bonus
    ? 'Закрыть секретный плейлист'
    : screen
      ? 'Свернуть видео'
      : 'Показать видео'

  return (
    <div
      className="music-device__controls"
      role="group"
      aria-label="Кнопки плеера"
    >
      <button
        type="button"
        title="Предыдущий трек"
        aria-label="Предыдущий трек"
        onClick={() => onSkip(-1)}
      >
        <span aria-hidden="true" data-icon="previous" />
      </button>
      <button
        ref={playRef}
        type="button"
        title={playLabel}
        aria-label={playLabel}
        onClick={onTogglePlayback}
      >
        <span aria-hidden="true" data-icon={playing ? 'pause' : 'play'} />
      </button>
      <button
        type="button"
        title="Следующий трек"
        aria-label="Следующий трек"
        onClick={() => onSkip(1)}
      >
        <span aria-hidden="true" data-icon="next" />
      </button>
      <button
        type="button"
        title="Плейлист"
        aria-label="Плейлист"
        aria-expanded={playlist}
        aria-controls="music-dock-playlist"
        onClick={onTogglePlaylist}
      >
        <span aria-hidden="true" data-icon="playlist" />
      </button>
      <button
        type="button"
        title={screenLabel}
        aria-label={screenLabel}
        aria-expanded={screen || bonus}
        aria-controls="music-device-screen"
        onClick={onToggleScreen}
      >
        <span aria-hidden="true" data-icon="screen" />
      </button>
    </div>
  )
}
