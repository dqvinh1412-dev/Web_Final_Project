import { prisma } from '../lib/prisma.js'
import { filterCatalog, findCatalogItem } from '../media/catalog.js'

const watchlistStates = ['watching', 'plan_to_watch', 'completed', 'on_hold', 'dropped']

export function listCatalog(req, res) {
  return res.json({ items: filterCatalog(req.query), catalogSource: 'repository' })
}

export async function getCatalogItemById(req, res) {
  const item = findCatalogItem(req.params.id)
  if (!item) return res.status(404).json({ message: 'Media item not found.' })

  // The repository catalog owns editorial fields and playback. Prisma owns comments.
  try {
    const comments = await prisma.mediaComment.findMany({
      where: { mediaId: item.id },
      orderBy: { createdAt: 'desc' },
    })
    return res.json({ item: { ...item, comments } })
  } catch {
    return res.json({ item: { ...item, comments: [] }, commentsAvailable: false })
  }
}

/**
 * GET /api/watchlist (SPEC-platform-experience CAP-7 & CAP-3)
 * Trả về danh sách Watchlist (5 trạng thái) & Continue Watching của user đang đăng nhập
 */
export async function getUserWatchlistAndProgress(req, res, next) {
  try {
    const records = await prisma.userWatchlistProgress.findMany({
      where: { userId: req.auth.userId },
      orderBy: { updatedAt: 'desc' },
    })

    return res.json({ items: records.map(record => ({
      ...record,
      media: findCatalogItem(record.mediaId) ?? null,
    })) })
  } catch (err) {
    return next(err)
  }
}

/**
 * PUT /api/watchlist/:mediaId (SPEC-home-discovery CAP-3, CAP-7 & SPEC-platform-experience CAP-7)
 * Upsert trạng thái Watchlist ('watching' | 'plan_to_watch' | 'completed' | 'on_hold' | 'dropped')
 * và tiến độ xem tập/chương (Continue Watching)
 */
export async function upsertWatchlistProgress(req, res, next) {
  try {
    const { mediaId } = req.params
    const {
      inWatchlist = true,
      trackingStatus = 'watching',
      currentUnit = 1,
      progressPercent = 0,
      badge = '1080p SUB',
      meta = 'Episode 1',
    } = req.body || {}
    if (!findCatalogItem(mediaId)) return res.status(404).json({ message: 'Media item not found.' })
    if (typeof inWatchlist !== 'boolean' || !watchlistStates.includes(trackingStatus) ||
        !Number.isSafeInteger(currentUnit) || currentUnit < 1 || currentUnit > 99999 ||
        !Number.isInteger(progressPercent) || progressPercent < 0 || progressPercent > 100 ||
        typeof badge !== 'string' || badge.length > 48 || typeof meta !== 'string' || meta.length > 200) {
      return res.status(400).json({ message: 'Invalid watchlist data.' })
    }

    const record = await prisma.userWatchlistProgress.upsert({
      where: {
        userId_mediaId: {
          userId: req.auth.userId,
          mediaId,
        },
      },
      update: {
        inWatchlist: Boolean(inWatchlist),
        trackingStatus: String(trackingStatus),
        currentUnit: Number(currentUnit),
        progressPercent: Number(progressPercent),
        badge: String(badge),
        meta: String(meta),
      },
      create: {
        userId: req.auth.userId,
        mediaId,
        inWatchlist: Boolean(inWatchlist),
        trackingStatus: String(trackingStatus),
        currentUnit: Number(currentUnit),
        progressPercent: Number(progressPercent),
        badge: String(badge),
        meta: String(meta),
      },
    })

    return res.json({ record })
  } catch (err) {
    return next(err)
  }
}

/**
 * DELETE /api/watchlist/:mediaId
 */
export async function deleteWatchlistItem(req, res, next) {
  try {
    const { mediaId } = req.params
    await prisma.userWatchlistProgress.deleteMany({
      where: {
        userId: req.auth.userId,
        mediaId,
      },
    })
    return res.json({ message: 'Removed from watchlist and history.' })
  } catch (err) {
    return next(err)
  }
}

/**
 * GET /api/comments/:mediaId (SPEC-platform-experience CAP-5)
 */
export async function listMediaComments(req, res, next) {
  try {
    const comments = await prisma.mediaComment.findMany({
      where: { mediaId: req.params.mediaId },
      orderBy: { createdAt: 'desc' },
    })
    return res.json({ comments })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /api/comments/:mediaId (SPEC-platform-experience CAP-5)
 */
export async function createMediaComment(req, res, next) {
  try {
    const { mediaId } = req.params
    const { content: input, unitLabel: unit = 'Episode 1', isSpoiler = false } = req.body || {}
    if (!findCatalogItem(mediaId)) return res.status(404).json({ message: 'Media item not found.' })

    if (typeof input !== 'string' || !input.trim() || input.length > 2000 ||
        typeof unit !== 'string' || !unit.trim() || unit.length > 80 || typeof isSpoiler !== 'boolean') {
      return res.status(400).json({ message: 'Invalid comment data.' })
    }

    const comment = await prisma.mediaComment.create({
      data: {
        mediaId,
        userId: req.auth.userId,
        authorName: req.auth.fullName || 'Anime Explorer',
        unitLabel: unit.trim(),
        content: input.trim(),
        isSpoiler,
        likes: 1,
      },
    })

    return res.status(201).json({ comment })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /api/comments/:commentId/like (SPEC-platform-experience CAP-5)
 */
export async function likeMediaComment(req, res, next) {
  try {
    const updated = await prisma.mediaComment.update({
      where: { id: req.params.commentId },
      data: {
        likes: { increment: 1 },
      },
    })
    return res.json({ comment: updated })
  } catch (err) {
    return next(err)
  }
}
