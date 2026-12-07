import { useEffect, useRef, useState } from 'react'
import { resolvePlayback } from '../../services/playback'
import { loadYouTube, type YouTubePlayer } from '../../services/youtubePlayer'
import { useCatalogStore } from '../../store/catalogStore'
import type { MediaItem } from '../../types/catalog'

interface Props {
  item: MediaItem
  unit: number
  onFullEnded?: () => void
  onDuration?: (seconds: number | null) => void
}
export function PlaybackPlayer(props: Props) {
  return <Session key={props.item.id + '/' + props.unit} {...props} />
}

function Session({ item, unit, onFullEnded, onDuration }: Props) {
  const source = resolvePlayback(item, unit)
  const { mode, value, transport, link } = source
  const [error, setError] = useState(false)
  const [restricted, setRestricted] = useState(false)
  const native = useRef<HTMLVideoElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const ended = useRef(onFullEnded)
  const durationChanged = useRef(onDuration)
  useEffect(() => { ended.current = onFullEnded }, [onFullEnded])
  useEffect(() => { durationChanged.current = onDuration }, [onDuration])

  useEffect(() => {
    if (!value || error) return
    let live = true
    let played = false
    let last = -1
    let measured: number | undefined
    let player: YouTubePlayer | undefined
    let timer: number | undefined
    let readyTimeout: number | undefined
    const video = native.current
    const container = host.current
    const saved = useCatalogStore.getState().continueWatching.find(row => row.mediaId === item.id && row.unitNumber === unit)
    const start = mode === 'full' && saved?.positionSeconds && saved.durationSeconds && saved.positionSeconds < saved.durationSeconds ? saved.positionSeconds : 0
    function sample(force = false, completed = false) {
      if (!live || mode !== 'full' || !played) return
      const duration = video?.duration ?? player?.getDuration()
      const time = video?.currentTime ?? player?.getCurrentTime()
      if (!duration || !Number.isFinite(duration) || time == null || !Number.isFinite(time) || time <= 0) return
      const seconds = completed ? duration : Math.min(time, duration)
      if (seconds === last || (!force && last >= 0 && Math.abs(seconds-last) < 3)) return
      useCatalogStore.getState().recordPlaybackProgress(item, unit, undefined, { seconds, duration })
      last = seconds
    }
    function playing() { played = true }
    function reportDuration(seconds = video?.duration ?? player?.getDuration()) {
      if (!live || seconds == null || !Number.isFinite(seconds) || seconds <= 0) return
      const rounded = Math.max(1, Math.floor(seconds))
      if (rounded === measured) return
      measured = rounded
      durationChanged.current?.(rounded)
    }
    function tick() { reportDuration(); sample() }
    function flush() { sample(true) }
    function pause() { flush(); played = false }
    function finish() {
      if (!live || mode !== 'full' || !played) return
      sample(true, true)
      played = false
      ended.current?.()
    }
    function nativeDuration() { reportDuration() }
    function resume() {
      reportDuration()
      if (video && start > 0 && start < video.duration) video.currentTime = start
    }
    function fail() {
      if (!live) return
      flush()
      live = false
      durationChanged.current?.(null)
      setError(true)
    }
    // HTML media may emit pause immediately before ended.
    function nativePause() { if (!video?.ended) pause() }
    if (video) {
      video.addEventListener('loadedmetadata', resume)
      video.addEventListener('durationchange', nativeDuration)
      if (video.readyState >= 1) resume()
      video.addEventListener('playing', playing)
      video.addEventListener('timeupdate', tick)
      video.addEventListener('pause', nativePause)
      video.addEventListener('ended', finish)
      video.addEventListener('error', fail)
    } else if (container && transport === 'youtube') {
      void loadYouTube().then(api => {
        if (!live) return
        const mount = document.createElement('div')
        container.replaceChildren(mount)
        readyTimeout = window.setTimeout(fail, 15000)
        player = new api.Player(mount, {
          videoId: value, width: '100%', height: '100%',
          playerVars: { origin: location.origin, playsinline: 1, start: Math.floor(start) },
          events: {
            onReady: ({ target }) => {
              if (!live) return
              clearTimeout(readyTimeout)
              target.getIframe().title = item.title
              reportDuration(target.getDuration())
            },
            onStateChange: ({ data, target }) => {
              if (!live) return
              reportDuration(target.getDuration())
              if (data === 1) playing()
              if (data === 2) pause()
              if (data === 0) finish()
            },
            onError: event => {
              if (!live) return
              setRestricted(event?.data === 101 || event?.data === 150)
              fail()
            },
          },
        })
        if (mode === 'full' || durationChanged.current) timer = window.setInterval(tick, 3000)
      }).catch(fail)
    }
    window.addEventListener('pagehide', flush)
    return () => {
      flush()
      live = false
      clearInterval(timer)
      clearTimeout(readyTimeout)
      window.removeEventListener('pagehide', flush)
      video?.removeEventListener('loadedmetadata', resume)
      video?.removeEventListener('durationchange', nativeDuration)
      video?.removeEventListener('playing', playing)
      video?.removeEventListener('timeupdate', tick)
      video?.removeEventListener('pause', nativePause)
      video?.removeEventListener('ended', finish)
      video?.removeEventListener('error', fail)
      player?.destroy()
    }
  }, [item, unit, mode, value, transport, error])

  if (error || !value) return <div role="status" className="grid h-full place-content-center gap-2 text-center text-sm">
    {restricted ? 'Playback unavailable here. The publisher restricts embedding.' : error
      ? 'Playback unavailable here.' : mode === 'external' ? 'Watch at the official source.' : 'Video unavailable.'}
    {link && <a className="text-cyan-300 underline" target="_blank" rel="noreferrer" href={link}>Open official source</a>}
  </div>
  return transport === 'html5'
    ? <video ref={native} src={value} controls playsInline preload="metadata" className="h-full w-full object-contain" />
    : <div className="h-full w-full" ref={host} />
}
