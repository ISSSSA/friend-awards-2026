import {
  lazy,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import { SceneBoundary } from '../../scene/SceneBoundary'
import { MusicControls } from './MusicControls'
import { TrackCover } from './TrackCover'
import { bonusTrackUrl, tracks } from './tracks'
import {
  YouTubeScreen,
  type Playback,
  type VideoRequest,
} from './YouTubeScreen'
import { TrackCredits, YouTubeTracks } from './YouTubeTracks'
import type { YouTubePlayer } from './youtube'
import './music-dock.css'

const PlayerScene = lazy(() => import('../../scene/PlayerScene'))
const messages: Partial<Record<Playback, string>> = {
  manual: 'Нажмите кнопку воспроизведения на экране YouTube.',
  unavailable: 'Управлять видео можно на экране YouTube.',
  error: 'Видео не запустилось. Повторите попытку или откройте его на YouTube.',
}

export function MusicDock() {
  const [selected, setSelected] = useState(0)
  const [playlist, setPlaylist] = useState(false)
  const [video, setVideo] = useState<VideoRequest | null>(null)
  const [playback, setPlayback] = useState<Playback>('paused')
  const [bonus, setBonus] = useState(false)
  const [bonusPlaying, setBonusPlaying] = useState(false)
  const [bonusError, setBonusError] = useState('')
  const [model, setModel] = useState<'loading' | 'ready' | 'unavailable'>(
    'loading',
  )
  const youtube = useRef<YouTubePlayer>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const attempt = useRef(0)
  const playButton = useRef<HTMLButtonElement>(null)

  const track = tracks[selected]
  const playing = bonus
    ? bonusPlaying
    : playback === 'playing' || playback === 'loading'

  function leaveBonus() {
    attempt.current++
    audio.current?.pause()
    setBonusPlaying(false)
    setBonus(false)
    setBonusError('')
  }

  function hideVideo() {
    youtube.current = null
    setVideo(null)
    setPlayback('paused')
  }

  function showVideo(index: number, autoplay: boolean) {
    leaveBonus()
    youtube.current = null
    setSelected(index)
    setVideo({ track: tracks[index], autoplay })
    setPlayback(autoplay ? 'loading' : 'paused')
  }

  function playBonus() {
    const player = audio.current
    if (!player) return
    hideVideo()
    setPlaylist(false)
    setBonus(true)
    setBonusError('')
    if (!player.paused) {
      attempt.current++
      player.pause()
      return
    }
    if (!player.hasAttribute('src') || player.error || player.ended) {
      player.src = bonusTrackUrl
    }
    const id = ++attempt.current
    void player.play().catch((reason: unknown) => {
      if (attempt.current !== id) return
      const blocked =
        reason instanceof DOMException && reason.name === 'NotAllowedError'
      setBonusError(
        blocked
          ? 'Нажмите кнопку воспроизведения на плеере.'
          : 'Секретный трек недоступен. Попробуйте позже.',
      )
    })
  }

  function togglePlayback() {
    if (bonus) {
      playBonus()
    } else if (video && playing) {
      if (youtube.current) youtube.current.pauseVideo()
      else hideVideo()
    } else if (video && youtube.current && playback !== 'error') {
      youtube.current.playVideo()
    } else {
      showVideo(selected, true)
    }
  }

  function skip(step: number) {
    const index = (selected + step + tracks.length) % tracks.length
    if (video) {
      showVideo(index, playing)
    } else {
      leaveBonus()
      setSelected(index)
    }
  }

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return
    if (
      event.code !== 'KeyJ' ||
      !event.altKey ||
      !event.shiftKey ||
      event.metaKey ||
      event.ctrlKey
    )
      return
    if (
      event.target instanceof Element &&
      event.target.closest(
        'input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"])',
      )
    )
      return
    event.preventDefault()
    playBonus()
  })

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      onShortcut(event)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <aside
      className="music-dock"
      aria-label="Музыкальный плеер"
      data-expanded={Boolean(video)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !(playlist || video || bonus)) return
        if (playlist) setPlaylist(false)
        else if (bonus) leaveBonus()
        else hideVideo()
        playButton.current?.focus()
      }}
    >
      <div className="music-device" data-model={model}>
        <div className="music-device__model" aria-hidden="true">
          {model !== 'unavailable' && (
            <SceneBoundary onFailure={() => setModel('unavailable')}>
              <Suspense fallback={null}>
                <PlayerScene
                  playing={playing}
                  onReady={() => setModel('ready')}
                />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        {model === 'unavailable' && (
          <span className="visually-hidden" role="status">
            3D-модель плеера недоступна на этом устройстве.
          </span>
        )}
        <div className="music-screen" id="music-device-screen">
          {video ? (
            <>
              <YouTubeScreen
                request={video}
                controller={youtube}
                onPlayback={setPlayback}
              />
              <TrackCredits track={track} />
              {messages[playback] && (
                <p className="music-screen__notice" role="status">
                  {messages[playback]}
                </p>
              )}
            </>
          ) : (
            <div className="music-screen__cover">
              <TrackCover
                key={bonus ? 'bonus' : track.video}
                video={bonus ? undefined : track.video}
              />
              <div aria-live="polite" className="music-screen__track">
                <strong>{bonus ? 'Секретный трек' : track.title}</strong>
                {!bonus && <small>{track.artist}</small>}
              </div>
            </div>
          )}
          <audio
            ref={audio}
            hidden={!bonus}
            preload="none"
            controls={bonus}
            aria-label="Секретный трек"
            onPlay={() => setBonusPlaying(true)}
            onPause={() => setBonusPlaying(false)}
            onEnded={() => setBonusPlaying(false)}
            onPlaying={() => setBonusError('')}
          />
          {bonusError && bonus && (
            <p className="music-screen__notice" role="status">
              {bonusError}
            </p>
          )}
        </div>
        <MusicControls
          playing={playing}
          playlist={playlist}
          screen={Boolean(video)}
          bonus={bonus}
          onTogglePlayback={togglePlayback}
          onSkip={skip}
          playRef={playButton}
          onTogglePlaylist={() => setPlaylist(!playlist)}
          onToggleScreen={() =>
            bonus
              ? leaveBonus()
              : video
                ? hideVideo()
                : showVideo(selected, false)
          }
        />
      </div>
      <div
        id="music-dock-playlist"
        className="music-dock__panel"
        hidden={!playlist}
      >
        <YouTubeTracks
          selected={bonus ? -1 : selected}
          onSelect={(index) => {
            showVideo(index, true)
            setPlaylist(false)
            playButton.current?.focus()
          }}
        />
      </div>
    </aside>
  )
}
