import { ArrowBigUp, MessageSquare, Pin, Plus } from 'lucide-react'
import { type FormEvent, useMemo, useState } from 'react'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'
import type { CommunityCategory } from '../types/catalog'

const CATEGORIES: ('All' | CommunityCategory)[] = [
  'All',
  'General',
  'Discussion',
  'Anime',
  'News & Updates',
  'Theories',
  'Suggestions',
]

export function CommunityPage() {
  const user = useAuthStore((s) => s.user)
  const posts = useCatalogStore((s) => s.communityPosts)
  const createCommunityPost = useCatalogStore((s) => s.createCommunityPost)
  const upvoteCommunityPost = useCatalogStore((s) => s.upvoteCommunityPost)

  const [selectedCategory, setSelectedCategory] = useState<'All' | CommunityCategory>('All')
  const [sortBy, setSortBy] = useState<'hot' | 'new' | 'top'>('hot')
  const [postTitle, setPostTitle] = useState('')
  const [postBody, setPostBody] = useState('')
  const [postCategory, setPostCategory] = useState<CommunityCategory>('Discussion')

  const visiblePosts = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? posts
        : posts.filter((p) => p.category === selectedCategory)

    return [...filtered].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      if (sortBy === 'top') return b.upvotes - a.upvotes
      if (sortBy === 'new') return b.id.localeCompare(a.id)
      return b.upvotes + b.repliesCount * 2 - (a.upvotes + a.repliesCount * 2)
    })
  }, [posts, selectedCategory, sortBy])

  const handleSubmitPost = (e: FormEvent) => {
    e.preventDefault()
    if (!postTitle.trim() || !postBody.trim()) return
    createCommunityPost({
      authorName: user?.fullName || 'Anime Explorer',
      category: postCategory,
      title: postTitle,
      body: postBody,
    })
    setPostTitle('')
    setPostBody('')
  }

  return (
    <YumeAppShell pageTitle="Community Forum">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              ANIME SUB DISCUSSIONS &amp; THEORIES
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
              Community <span className="font-serif-accent text-[#67E8F9]">Forum</span>
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            {(['hot', 'new', 'top'] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={sortBy === s}
                onClick={() => setSortBy(s)}
                className={`h-8 cursor-pointer rounded-full border px-3.5 text-xs font-bold capitalize ${
                  sortBy === s
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                selectedCategory === cat
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Create New Thread Form */}
        <form
          onSubmit={handleSubmitPost}
          className="space-y-3 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#EEF6FA]">Start a New Discussion</h2>
            <select
              aria-label="Post category"
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value as CommunityCategory)}
              className="h-8 rounded-full border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-semibold text-[#67E8F9]"
            >
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            aria-label="Post title"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Thread title..."
            className="h-10 w-full rounded-xl border border-[#162230] bg-[#020509] px-3.5 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
          />
          <textarea
            rows={2}
            aria-label="Post body"
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Write your theory, review, or question..."
            className="w-full rounded-xl border border-[#162230] bg-[#020509] p-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="auth-transition cta-glow inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFFFFF] px-5 text-xs font-extrabold text-[#02060B]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish Post</span>
            </button>
          </div>
        </form>

        {/* Thread Feed */}
        <section aria-label="Community Threads" className="space-y-3">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="flex items-start gap-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5"
            >
              <button
                type="button"
                onClick={() => upvoteCommunityPost(post.id)}
                aria-label={`Upvote ${post.title}`}
                className="flex w-12 shrink-0 cursor-pointer flex-col items-center rounded-xl border border-[#1B2938] bg-[#0F1823] py-2 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
              >
                <ArrowBigUp className="h-5 w-5" aria-hidden="true" />
                <span>{post.upvotes}</span>
              </button>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {post.isPinned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#67E8F9]/15 px-2 py-0.5 font-bold text-[#67E8F9]">
                      <Pin className="h-3 w-3" aria-hidden="true" />
                      Pinned
                    </span>
                  ) : null}
                  <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-0.5 font-semibold text-[#67E8F9]">
                    {post.category}
                  </span>
                  <span className="font-bold text-[#EEF6FA]">{post.authorName}</span>
                  <span className="rounded bg-[#0F1823] px-1.5 py-0.5 text-[10px] font-bold text-[#8FA3B3]">
                    Lv.{post.authorLevel} · {post.authorTier}
                  </span>
                  <span className="text-[#5C7285]">{post.createdAt}</span>
                </div>

                <h3 className="text-base font-bold text-[#EEF6FA]">{post.title}</h3>
                <p className="text-xs leading-relaxed text-[#8FA3B3]">{post.body}</p>

                <div className="pt-1 text-[11px] font-semibold text-[#8FA3B3]">
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                    {post.repliesCount} replies
                  </span>
                </div>
              </div>
            </article>
          ))}
        </section>
      </div>
    </YumeAppShell>
  )
}
