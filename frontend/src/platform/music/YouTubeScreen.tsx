import { useEffect, useRef, type RefObject } from 'react'
import type { Track } from './tracks'
import { loadYouTubeApi, type YouTubePlayer } from './youtube'

export type Playback =
  'paused' | 'loading' | 'playing' | 'manual' | 'unavailable' | 'error'
export type VideoRequest = { track: Track; autoplay: boolean }

const playbackStates: Record<number, Playback> = {
  0: 'paused',
  1: 'playing',
  2: 'paused',
  3: 'loading',
  5: 'paused',
}

export function YouTubeScreen({
  request,
  controller,
  onPlayback,
}: {
  request: VideoRequest
  controller: RefObject<YouTubePlayer | null>
  onPlayback: (state: Playback) => void
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const { track, autoplay } = request
    const iframe = document.createElement('iframe')
    const address = new URL(
      `https://www.youtube-nocookie.com/embed/${track.video}`,
    )
    address.searchParams.set('enablejsapi', '1')
    address.searchParams.set('origin', window.location.origin)
    address.searchParams.set('playsinline', '1')
    if (autoplay) address.searchParams.set('autoplay', '1')
    iframe.src = address.href
    iframe.title = `YouTube — ${track.title}`
    iframe.referrerPolicy = 'strict-origin-when-cross-origin'
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    iframe.allowFullscreen = true
    host.current?.append(iframe)

    let active = true
    let player: YouTubePlayer | undefined
    const timer = window.setTimeout(() => {
      if (active && !controller.current) onPlayback('unavailable')
    }, 12_000)

    function update(state: Playback) {
      if (active) onPlayback(state)
    }

    void loadYouTubeApi()
      .then((api) => {
        if (!active) return
        player = new api.Player(iframe, {
          events: {
            onReady({ target }) {
              if (!active) return
              window.clearTimeout(timer)
              controller.current = target
              const state = target.getPlayerState()
              if (autoplay && (state === -1 || state === 5)) {
                target.playVideo()
              } else {
                update(playbackStates[state] ?? 'paused')
              }
            },
            onStateChange({ data }) {
              const state = playbackStates[data]
              if (state) update(state)
            },
            onAutoplayBlocked: () => update('manual'),
            onError: () => update('error'),
          },
        })
      })
      .catch(() => update('unavailable'))

    return () => {
      active = false
      window.clearTimeout(timer)
      if (controller.current === player) controller.current = null
      player?.destroy()
      iframe.remove()
    }
  }, [controller, onPlayback, request])

  return <div ref={host} className="music-screen__youtube" />
}
