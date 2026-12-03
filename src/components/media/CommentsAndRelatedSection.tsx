import {
  AlertTriangle,
  Eye,
  Heart,
  MessageSquare,
  Send,
  Sparkles,
  Star,
} from 'lucide-react'
import { type FormEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATALOG_ITEMS } from '../../services/catalogData'
import { useAuthStore } from '../../store/authStore'
import { getMediaRoutePath, useCatalogStore } from '../../store/catalogStore'
import type { MediaItem } from '../../types/catalog'

export function CommentsAndRelatedSection({
  item,
  activeUnitLabel,
}: {
  item: MediaItem
  activeUnitLabel: string
}) {
  const user = useAuthStore((s) => s.user)
  const commentsByMediaId = useCatalogStore((s) => s.commentsByMediaId)
  const addComment = useCatalogStore((s) => s.addComment)
  const likeComment = useCatalogStore((s) => s.likeComment)

  const [commentText, setCommentText] = useState('')
  const [containsSpoiler, setContainsSpoiler] = useState(false)
  const [revealedCommentIds, setRevealedCommentIds] = useState<string[]>([])

  const comments = commentsByMediaId[item.id] ?? []

  const relatedItems = useMemo(() => {
    return CATALOG_ITEMS.filter(
      (candidate) =>
        candidate.id !== item.id &&
        (candidate.genres.some((g) => item.genres.includes(g)) ||
          candidate.studio === item.studio),
    ).slice(0, 4)
  }, [item])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    addComment({
      mediaId: item.id,
      authorName: user?.fullName || 'Anime Explorer',
      unitLabel: activeUnitLabel,
      content: commentText,
      isSpoiler: containsSpoiler,
    })
    setCommentText('')
    setContainsSpoiler(false)
  }

  const toggleRevealSpoiler = (commentId: string) => {
    setRevealedCommentIds((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId],
    )
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* CAP-5: Community Episode/Chapter Comments with Spoiler Guard */}
      <section
        aria-label="Community Comments & Reviews"
        className="space-y-5 lg:col-span-7"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
            <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
              Community <span className="font-serif-accent text-[#67E8F9]">Discussion</span>
            </h2>
            <span className="rounded-full border border-[#1B2938] bg-[#0A1017] px-2.5 py-0.5 text-xs font-semibold text-[#8FA3B3]">
              {comments.length}
            </span>
          </div>
          <span className="text-xs text-[#8FA3B3]">{activeUnitLabel}</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-[#1B2938] bg-[#0A1017] p-4"
        >
          <div>
            <label
              htmlFor="comment-textarea"
              className="mb-1.5 block text-xs font-semibold text-[#EEF6FA]"
            >
              Add a comment or review
            </label>
            <textarea
              id="comment-textarea"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Share your thoughts on ${item.title} (${activeUnitLabel})...`}
              className="auth-transition w-full rounded-[10px] border border-[#162230] bg-[#020509] p-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#8FA3B3]">
              <input
                type="checkbox"
                checked={containsSpoiler}
                onChange={(e) => setContainsSpoiler(e.target.checked)}
                className="h-4 w-4 rounded border-[#1B2938] bg-[#020509] accent-[#67E8F9]"
              />
              <span>Contains Spoiler</span>
            </label>

            <button
              type="submit"
              className="auth-transition cta-glow inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#FFFFFF] px-4 text-xs font-extrabold text-[#02060B] hover:bg-[#EEF6FA]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {comments.map((comment) => {
            const isRevealed =
              !comment.isSpoiler || revealedCommentIds.includes(comment.id)

            return (
              <article
                key={comment.id}
                className="rounded-xl border border-[#1B2938] bg-[#0A1017] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#67E8F9]/40 bg-[#0F1823] text-[10px] font-bold text-[#67E8F9]">
                      {comment.authorName.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-xs font-bold text-[#EEF6FA]">
                      {comment.authorName}
                    </span>
                    <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-2 py-0.5 text-[10px] font-semibold text-[#67E8F9]">
                      {comment.unitLabel}
                    </span>
                    {comment.isSpoiler ? (
                      <span className="rounded-full border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-2 py-0.5 text-[10px] font-bold text-[#F43F5E]">
                        SPOILER
                      </span>
                    ) : null}
                  </div>
                  <span className="text-[11px] text-[#5C7285]">{comment.createdAt}</span>
                </div>

                <div className="mt-3">
                  {isRevealed ? (
                    <p className="text-xs leading-relaxed text-[#EEF6FA]">
                      {comment.content}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleRevealSpoiler(comment.id)}
                      className="auth-transition flex w-full cursor-pointer items-center justify-between rounded-lg border border-[#F43F5E]/40 bg-[#0F1823] px-3.5 py-2.5 text-left text-xs font-semibold text-[#FFF1F2] hover:border-[#F43F5E]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <AlertTriangle
                          className="h-3.5 w-3.5 text-[#F43F5E]"
                          aria-hidden="true"
                        />
                        <span>Spoiler Warning — Click to reveal</span>
                      </span>
                      <Eye className="h-3.5 w-3.5 text-[#8FA3B3]" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => likeComment(item.id, comment.id)}
                    aria-label={`Like comment by ${comment.authorName}`}
                    className="auth-transition inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-1 text-[11px] font-semibold text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                  >
                    <Heart className="h-3 w-3 text-[#67E8F9]" aria-hidden="true" />
                    <span>{comment.likes}</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* CAP-6: Related & Recommended Titles Rail */}
      <section
        aria-label="Related & Recommended"
        className="space-y-4 lg:col-span-5"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
          <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
            Related &amp; <span className="font-serif-accent text-[#67E8F9]">Recommended</span>
          </h2>
        </div>

        <div className="space-y-3">
          {relatedItems.map((rel) => (
            <article
              key={rel.id}
              className="auth-transition group relative flex items-center justify-between gap-3.5 overflow-hidden rounded-xl border border-[#1B2938] bg-[#0A1017] p-3.5 hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
            >
              <img
                src={rel.bannerUrl || rel.posterUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 transition-opacity group-hover:opacity-25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020509]/95 via-[#0A1017]/85 to-[#0A1017]/75"
              />
              <img
                src={rel.posterUrl}
                alt=""
                aria-hidden="true"
                className="relative z-10 h-16 w-12 shrink-0 rounded-lg border border-[#1B2938] object-cover"
              />
              <div className="relative z-10 min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#0F1823] px-2 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                    {rel.format}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EEF6FA]">
                    <Star
                      className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]"
                      aria-hidden="true"
                    />
                    {rel.rating}
                  </span>
                  <span className="truncate text-[11px] text-[#8FA3B3]">
                    {rel.studio}
                  </span>
                </div>
                <h3 className="truncate text-sm font-bold text-[#EEF6FA]">
                  {rel.title}
                </h3>
                <p className="truncate text-xs text-[#8FA3B3]">
                  {rel.genres.join(' · ')}
                </p>
              </div>

              <Link
                to={getMediaRoutePath(rel)}
                aria-label={`Open ${rel.title}`}
                className="relative z-10 auth-transition inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
              >
                {rel.kind === 'manga' ? 'Read' : 'Watch'} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
