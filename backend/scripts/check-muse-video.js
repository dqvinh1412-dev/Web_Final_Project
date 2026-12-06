// Run from backend with node --env-file=.env scripts/check-muse-video.js
const key = process.env.YOUTUBE_API_KEY
if (!key) {
  console.log('Candidate pending: configure YOUTUBE_API_KEY in backend/.env.')
} else {
  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/videos')
    url.search = new URLSearchParams({ part: 'snippet,status,contentDetails', id: 'cyxyZnqDwTk' })
    const response = await fetch(url, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('YouTube API HTTP ' + response.status)
    const video = (await response.json()).items?.[0]
    if (!video) throw new Error('Video unavailable')
    const { allowed, blocked } = video.contentDetails.regionRestriction ?? {}
    const vietnamAllowed = (!allowed || allowed.includes('VN')) && !blocked?.includes('VN')
    console.log({
      title: video.snippet.title, channel: video.snippet.channelId,
      museChannelMatches: video.snippet.channelId === 'UCott96qGP5ADmsB_yNQMvDA',
      duration: video.contentDetails.duration, privacy: video.status.privacyStatus,
      uploadStatus: video.status.uploadStatus, embeddable: video.status.embeddable, vietnamAllowed,
    })
    console.log('Manual content, catalog mapping and VN browser review required before publication.')
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Verification failed')
    process.exitCode = 1
  }
}
