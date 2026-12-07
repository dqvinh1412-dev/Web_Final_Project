export interface YouTubePlayer {
  destroy(): void
  getCurrentTime(): number
  getDuration(): number
  getIframe(): HTMLIFrameElement
}
interface YouTubeApi {
  Player: new (element: HTMLElement, options: {
    videoId: string
    width: string
    height: string
    playerVars: { origin: string; playsinline: number; start: number }
    events: {
      onReady(event: { target: YouTubePlayer }): void
      onStateChange(event: { data: number; target: YouTubePlayer }): void
      onError(event?: { data: number }): void
    }
  }) => YouTubePlayer
}
declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}
let pending: Promise<YouTubeApi> | undefined
export function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!pending) {
    pending = new Promise<YouTubeApi>((resolve, reject) => {
      const script = document.createElement('script')
      const previous = window.onYouTubeIframeAPIReady
      let settled = false
      function finish() {
        if (settled) return
        settled = true
        clearTimeout(timeout)
        window.onYouTubeIframeAPIReady = previous
        if (window.YT?.Player) resolve(window.YT)
        else { script.remove(); reject(new Error('YouTube player unavailable')) }
      }
      const timeout = window.setTimeout(finish, 15000)
      window.onYouTubeIframeAPIReady = () => { try { previous?.() } finally { finish() } }
      script.onerror = finish
      script.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(script)
    }).catch(error => { pending = undefined; throw error })
  }
  return pending
}
