import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ScrollText,
  ZoomIn,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { CommentsAndRelatedSection } from '../components/media/CommentsAndRelatedSection'
import { BrandWordmark } from '../components/ui/auth-primitives'
import { getMediaItemById, useCatalogStore } from '../store/catalogStore'
import type { MangaPagePanel } from '../types/catalog'

const FALLBACK_PANELS: MangaPagePanel[] = [
  {
    pageNumber: 1,
    caption: 'PANEL 01 · OPENING SEQUENCE',
    dialogue: '“The ink of the old scroll awakens beneath the midnight blade.”',
    panelTone: 'from-[#0F263B] via-[#091522] to-[#04080E]',
  },
  {
    pageNumber: 2,
    caption: 'PANEL 02 · CLASH IN THE RAIN',
    dialogue: '“Every strike echoes across the silent district.”',
    panelTone: 'from-[#162C42] via-[#0B1826] to-[#050910]',
  },
  {
    pageNumber: 3,
    caption: 'PANEL 03 · AWAKENED RESOLVE',
    dialogue: '“Stand firm — the final gate opens at dawn.”',
    panelTone: 'from-[#1A344E] via-[#0D1E2E] to-[#04070C]',
  },
]

export function ReadMangaPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const item = getMediaItemById(id ?? '')
  const recordPlaybackProgress = useCatalogStore((s) => s.recordPlaybackProgress)

  const initialChapter =
    Number(searchParams.get('unit')) || item?.latestRelease.unitNumber || 1

  const [activeChapterNumber, setActiveChapterNumber] = useState<number>(initialChapter)
  const [readingMode, setReadingMode] = useState<'vertical' | 'single'>('vertical')
  const [zoomLevel, setZoomLevel] = useState<'100%' | '125%' | 'Fit Width'>('100%')
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0)

  useEffect(() => {
    if (!item) return
    recordPlaybackProgress(item, activeChapterNumber, 'MANGA')
  }, [activeChapterNumber, item, recordPlaybackProgress])

  if (!item) {
    return <Navigate to="/" replace />
  }

  const panels = item.mangaPages ?? FALLBACK_PANELS
  const currentPanel = panels[currentPageIndex] ?? panels[0]

  const currentChapterIndex = item.episodes.findIndex(
    (ep) => ep.number === activeChapterNumber,
  )
  const prevChapter =
    currentChapterIndex > 0 ? item.episodes[currentChapterIndex - 1] : null
  const nextChapter =
    currentChapterIndex >= 0 && currentChapterIndex < item.episodes.length - 1
      ? item.episodes[currentChapterIndex + 1]
      : null

  const zoomWidthClass =
    zoomLevel === '125%'
      ? 'max-w-4xl'
      : zoomLevel === 'Fit Width'
        ? 'max-w-6xl'
        : 'max-w-3xl'

  return (
    <div className="min-h-screen bg-[#020509] text-[#EEF6FA]">
      {/* Sticky Reader Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#1B2938] bg-[#020509]/92 backdrop-blur-md">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandWordmark />
            <Link
              to="/home"
              className="auth-transition inline-flex items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3.5 py-1.5 text-xs font-semibold text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home Hub</span>
            </Link>
            <Link
              to="/manga"
              className="auth-transition hidden items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 py-1.5 text-xs font-semibold text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9] sm:inline-flex"
            >
              <span>Manga Hub</span>
            </Link>
          </div>

          {/* CAP-2: Chapter Selector, Reading Mode & Zoom Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="chapter-select" className="sr-only">
              Select Chapter
            </label>
            <select
              id="chapter-select"
              aria-label="Select Chapter"
              value={activeChapterNumber}
              onChange={(e) => {
                setActiveChapterNumber(Number(e.target.value))
                setCurrentPageIndex(0)
              }}
              className="h-9 rounded-full border border-[#1B2938] bg-[#0F1823] px-3.5 text-xs font-bold text-[#67E8F9] focus:border-[#38BDF8] focus:outline-none"
            >
              {item.episodes.map((ch) => (
                <option key={ch.number} value={ch.number}>
                  Chapter {ch.number} · {ch.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={readingMode === 'vertical'}
              onClick={() => setReadingMode('vertical')}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${
                readingMode === 'vertical'
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vertical Webtoon</span>
            </button>

            <button
              type="button"
              aria-pressed={readingMode === 'single'}
              onClick={() => setReadingMode('single')}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${
                readingMode === 'single'
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Single Page</span>
            </button>

            <div className="flex items-center gap-1">
              <ZoomIn className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
              {(['100%', '125%', 'Fit Width'] as const).map((zoom) => (
                <button
                  key={zoom}
                  type="button"
                  aria-pressed={zoomLevel === zoom}
                  onClick={() => setZoomLevel(zoom)}
                  className={`auth-transition h-8 cursor-pointer rounded-full border px-2.5 text-xs font-semibold ${
                    zoomLevel === zoom
                      ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                      : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                  }`}
                >
                  {zoom}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              DEDICATED MANGA &amp; WEBTOON READER · {item.studio}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#EEF6FA] sm:text-3xl">
              {item.title} · Chapter {activeChapterNumber}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => {
                if (prevChapter) {
                  setActiveChapterNumber(prevChapter.number)
                  setCurrentPageIndex(0)
                }
              }}
              className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Prev Chapter</span>
            </button>
            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => {
                if (nextChapter) {
                  setActiveChapterNumber(nextChapter.number)
                  setCurrentPageIndex(0)
                }
              }}
              className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next Chapter</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* CAP-2: Reading Canvas (Vertical Webtoon vs Single Page) */}
        <section
          aria-label="Manga Chapter Canvas"
          className={`mx-auto ${zoomWidthClass} space-y-4`}
        >
          {readingMode === 'vertical' ? (
            <div className="space-y-4">
              {panels.map((panel) => (
                <article
                  key={panel.pageNumber}
                  className={`flex min-h-[260px] flex-col justify-between rounded-2xl border border-[#1B2938] bg-gradient-to-b ${panel.panelTone} p-7`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-[#67E8F9]/30 bg-[#020509]/80 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#67E8F9]">
                      {panel.caption}
                    </span>
                    <span className="text-xs font-semibold text-[#8FA3B3]">
                      Page {panel.pageNumber} / {panels.length}
                    </span>
                  </div>
                  <p className="my-8 text-center font-serif-accent text-2xl text-[#EEF6FA] sm:text-3xl">
                    {panel.dialogue}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#8FA3B3]">
                    <span>Chapter {activeChapterNumber}</span>
                    <span>Vertical Webtoon Stream · {zoomLevel}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <article
                className={`flex min-h-[360px] flex-col justify-between rounded-2xl border border-[#38BDF8]/40 bg-gradient-to-b ${currentPanel.panelTone} p-8`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-[#67E8F9]/40 bg-[#020509]/85 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#67E8F9]">
                    {currentPanel.caption}
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#020509]/85 px-3 py-1 text-xs font-bold text-[#EEF6FA]">
                    Page {currentPanel.pageNumber} of {panels.length}
                  </span>
                </div>

                <p className="my-12 text-center font-serif-accent text-2xl text-[#EEF6FA] sm:text-3xl">
                  {currentPanel.dialogue}
                </p>

                <div className="flex items-center justify-between border-t border-[#1B2938]/80 pt-4">
                  <button
                    type="button"
                    disabled={currentPageIndex === 0}
                    onClick={() => setCurrentPageIndex((idx) => Math.max(0, idx - 1))}
                    className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#020509]/85 px-3.5 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous Page</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Single Page Flip · {zoomLevel}
                  </span>

                  <button
                    type="button"
                    disabled={currentPageIndex >= panels.length - 1}
                    onClick={() =>
                      setCurrentPageIndex((idx) =>
                        Math.min(panels.length - 1, idx + 1),
                      )
                    }
                    className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#020509]/85 px-3.5 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next Page</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          )}
        </section>

        {/* CAP-5 & CAP-6: Community Comments with Spoiler Guard & Related Recommendations */}
        <CommentsAndRelatedSection
          item={item}
          activeUnitLabel={`Chapter ${activeChapterNumber}`}
        />
      </main>
    </div>
  )
}
