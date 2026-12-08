export type YouTubePlayer = {
  playVideo: () => void
  pauseVideo: () => void
  getPlayerState: () => number
  destroy: () => void
}

type PlayerEvent = { target: YouTubePlayer }

type YouTubeApi = {
  Player: new (
    iframe: HTMLIFrameElement,
    options: {
      events: {
        onReady: (event: PlayerEvent) => void
        onStateChange: (event: PlayerEvent & { data: number }) => void
        onAutoplayBlocked: () => void
        onError: () => void
      }
    },
  ) => YouTubePlayer
}

type YouTubeWindow = Window & {
  YT?: YouTubeApi
  onYouTubeIframeAPIReady?: () => void
}

let pending: Promise<YouTubeApi> | undefined

export function loadYouTubeApi() {
  const browser = window as YouTubeWindow
  if (browser.YT?.Player) return Promise.resolve(browser.YT)
  if (pending) return pending

  pending = new Promise<YouTubeApi>((resolve, reject) => {
    const script = document.createElement('script')
    const previous = browser.onYouTubeIframeAPIReady
    const timer = window.setTimeout(failed, 12_000)

    function finish() {
      window.clearTimeout(timer)
      if (browser.onYouTubeIframeAPIReady === ready) {
        browser.onYouTubeIframeAPIReady = previous
      }
    }

    function failed() {
      finish()
      script.remove()
      pending = undefined
      reject(new Error('YouTube IFrame API unavailable'))
    }

    function ready() {
      if (!browser.YT?.Player) {
        failed()
        return
      }
      finish()
      resolve(browser.YT)
      previous?.()
    }

    browser.onYouTubeIframeAPIReady = ready
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = failed
    document.head.append(script)
  })

  return pending
}
