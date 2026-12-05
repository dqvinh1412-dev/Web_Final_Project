import {
  Lock,
  Pause,
  Play,
  Plus,
  Send,
  Users,
} from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_ITEMS } from '../services/catalogData'
import { useAuthStore } from '../store/authStore'
import { getMediaItemById, useCatalogStore } from '../store/catalogStore'

const REACTION_EMOJIS = ['🔥', '😭', '🤯', '👏', '❤️'] as const

export function WatchPartyPage() {
  const [searchParams] = useSearchParams()
  const prefillAnime = searchParams.get('anime') ?? 'solo-leveling-s2'
  const prefillEp = Number(searchParams.get('ep')) || 14

  const user = useAuthStore((s) => s.user)
  const watchParties = useCatalogStore((s) => s.watchParties)
  const createWatchParty = useCatalogStore((s) => s.createWatchParty)
  const togglePartyPlayback = useCatalogStore((s) => s.togglePartyPlayback)
  const addPartyMessage = useCatalogStore((s) => s.addPartyMessage)

  const animeList = CATALOG_ITEMS.filter((i) => i.kind === 'anime')

  const [selectedAnimeId, setSelectedAnimeId] = useState(prefillAnime)
  const [selectedEpisode, setSelectedEpisode] = useState(prefillEp)
  const [isPrivate, setIsPrivate] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [activeRoomCode, setActiveRoomCode] = useState<string>(
    watchParties[0]?.roomCode ?? 'YUME-7742',
  )
  const [chatInput, setChatInput] = useState('')

  const activeRoom =
    watchParties.find((r) => r.roomCode === activeRoomCode) ?? watchParties[0]
  const activeMedia = activeRoom ? getMediaItemById(activeRoom.animeId) : undefined

  const handleHostRoom = (e: FormEvent) => {
    e.preventDefault()
    const created = createWatchParty({
      hostName: user?.fullName || 'Anime Explorer',
      animeId: selectedAnimeId,
      episodeNumber: selectedEpisode,
      isPrivate,
    })
    setActiveRoomCode(created.roomCode)
  }

  const handleJoinByCode = (e: FormEvent) => {
    e.preventDefault()
    const normalized = joinCode.trim().toUpperCase()
    const found = watchParties.find((r) => r.roomCode === normalized)
    if (found) {
      setActiveRoomCode(found.roomCode)
      setJoinCode('')
    }
  }

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault()
    if (!activeRoom || !chatInput.trim()) return
    addPartyMessage(
      activeRoom.roomCode,
      user?.fullName || 'Anime Explorer',
      chatInput,
    )
    setChatInput('')
  }

  return (
    <YumeAppShell pageTitle="Watch Together BETA">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/35 bg-[#0F1823] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              <Users className="h-3 w-3" aria-hidden="true" />
              WATCH TOGETHER · BETA
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
              Watch <span className="font-serif-accent text-[#67E8F9]">Party</span> Rooms
            </h1>
          </div>

          <form onSubmit={handleJoinByCode} className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Join by room code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Room code (e.g. YUME-7742)"
              className="h-10 rounded-xl border border-[#162230] bg-[#0A1017] px-3.5 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9]"
            >
              Join Room
            </button>
          </form>
        </div>

        {/* Active Room Stage + Live Chat */}
        {activeRoom && activeMedia ? (
          <section
            aria-label="Active Watch Party Stage"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-[#0A1017] lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2938] bg-[#020509] px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[#67E8F9]/40 bg-[#0F1823] px-3 py-1 text-xs font-extrabold text-[#67E8F9]">
                    {activeRoom.roomCode}
                  </span>
                  <span className="text-xs font-bold text-[#EEF6FA]">
                    {activeMedia.title} · Ep {activeRoom.episodeNumber}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#8FA3B3]">
                  Host: {activeRoom.hostName} · {activeRoom.viewerCount} watching
                </span>
              </div>

              <div className="relative aspect-video bg-[#020509]">
                {activeMedia.videoSource.directVideoUrl ? (
                  <video
                    key={activeRoom.roomCode}
                    src={activeMedia.videoSource.directVideoUrl}
                    poster={activeMedia.posterUrl}
                    controls
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : activeMedia.videoSource.youtubeEmbedUrl &&
                  !activeMedia.videoSource.youtubeEmbedUrl.includes('listType=search') ? (
                  <iframe
                    title={`${activeMedia.title} official trailer`}
                    src={activeMedia.videoSource.youtubeEmbedUrl}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : activeMedia.videoSource.trailerSearchUrl ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                    <p className="text-xs font-semibold text-[#8FA3B3]">
                      Official trailer opens on YouTube.
                    </p>
                    <a
                      href={activeMedia.videoSource.trailerSearchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[#FFFFFF] px-4 py-2 text-xs font-extrabold text-[#02060B]"
                    >
                      Open Official Trailer
                    </a>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center px-6 text-center text-xs font-semibold text-[#8FA3B3]">
                    This title has no playable video source.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => togglePartyPlayback(activeRoom.roomCode)}
                  className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFFFFF] px-4 text-xs font-extrabold text-[#02060B]"
                >
                  {activeRoom.isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Synced: Playing</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Synced: Paused</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  {REACTION_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() =>
                        addPartyMessage(
                          activeRoom.roomCode,
                          user?.fullName || 'Anime Explorer',
                          `Reacted ${emoji}`,
                          emoji,
                        )
                      }
                      aria-label={`Send reaction ${emoji}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1B2938] bg-[#0F1823] text-sm hover:border-[#38BDF8]"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Room Chat */}
            <aside className="flex flex-col justify-between rounded-2xl border border-[#1B2938] bg-[#0A1017] p-4 lg:col-span-4">
              <div>
                <h2 className="border-b border-[#1B2938] pb-3 text-sm font-bold text-[#EEF6FA]">
                  Live Party Chat ({activeRoom.messages.length})
                </h2>
                <div className="mt-3 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                  {activeRoom.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[#1B2938]/70 bg-[#0F1823] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#67E8F9]">
                          {msg.senderName}
                        </span>
                        <span className="text-[10px] text-[#5C7285]">{msg.sentAt}</span>
                      </div>
                      <p className="mt-1 text-[#EEF6FA]">{msg.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendChat} className="mt-4 flex gap-2">
                <input
                  type="text"
                  aria-label="Party chat message"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Say something to the room..."
                  className="h-10 flex-1 rounded-xl border border-[#162230] bg-[#020509] px-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send party message"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#FFFFFF] text-[#02060B]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </aside>
          </section>
        ) : null}

        {/* Host New Room + Active Rooms List */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleHostRoom}
            className="space-y-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-[#EEF6FA]">Host a Watch Party</h2>
            <div className="space-y-2">
              <label
                htmlFor="party-anime"
                className="block text-xs font-semibold text-[#8FA3B3]"
              >
                Select Anime
              </label>
              <select
                id="party-anime"
                value={selectedAnimeId}
                onChange={(e) => setSelectedAnimeId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-semibold text-[#EEF6FA]"
              >
                {animeList.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="party-ep"
                  className="block text-xs font-semibold text-[#8FA3B3]"
                >
                  Episode #
                </label>
                <input
                  id="party-ep"
                  type="number"
                  min={1}
                  value={selectedEpisode}
                  onChange={(e) => setSelectedEpisode(Number(e.target.value) || 1)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-semibold text-[#EEF6FA]"
                />
              </div>

              <label className="mt-6 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#8FA3B3]">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="h-4 w-4 accent-[#67E8F9]"
                />
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Private Room</span>
              </label>
            </div>

            <button
              type="submit"
              className="auth-transition cta-glow inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] text-xs font-extrabold text-[#02060B]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create &amp; Launch Room</span>
            </button>
          </form>

          <section className="space-y-3 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5 lg:col-span-7">
            <h2 className="text-base font-bold text-[#EEF6FA]">
              Active Watch Parties ({watchParties.length})
            </h2>
            <div className="space-y-2.5">
              {watchParties.map((room) => {
                const media = getMediaItemById(room.animeId)
                return (
                  <div
                    key={room.roomCode}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#1B2938] bg-[#0F1823] p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#67E8F9]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#67E8F9]">
                          {room.roomCode}
                        </span>
                        <span className="text-xs text-[#8FA3B3]">
                          Host: {room.hostName}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-[#EEF6FA]">
                        {media?.title ?? room.animeId} · Ep {room.episodeNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveRoomCode(room.roomCode)}
                      className="h-9 cursor-pointer rounded-lg border border-[#38BDF8]/50 bg-[#0A1017] px-3.5 text-xs font-bold text-[#67E8F9]"
                    >
                      Enter
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </YumeAppShell>
  )
}
