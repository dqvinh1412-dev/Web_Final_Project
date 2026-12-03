import { prisma } from '../lib/prisma.js'

/**
 * GET /api/catalog (SPEC-home-discovery CAP-1..CAP-6)
 * Hỗ trợ lọc theo query: ?kind=anime|manga, ?genre=Action, ?airingDay=Sat, ?q=keyword
 */
export async function listCatalog(req, res, next) {
  try {
    const { kind, genre, airingDay, q } = req.query
    const where = {}

    if (kind && (kind === 'anime' || kind === 'manga')) {
      where.kind = String(kind)
    }
    if (airingDay) {
      where.airingDay = String(airingDay)
    }
    if (genre && genre !== 'All Genres') {
      where.genres = { has: String(genre) }
    }
    if (q && String(q).trim()) {
      const search = String(q).trim()
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { nativeTitle: { contains: search, mode: 'insensitive' } },
        { studio: { contains: search, mode: 'insensitive' } },
      ]
    }

    const items = await prisma.mediaCatalog.findMany({
      where,
      orderBy: { trendingRank: 'asc' },
    })

    return res.json({ items })
  } catch (err) {
    return next(err)
  }
}

/**
 * GET /api/catalog/:id (SPEC-platform-experience CAP-1, CAP-2)
 */
export async function getCatalogItemById(req, res, next) {
  try {
    const item = await prisma.mediaCatalog.findUnique({
      where: { id: req.params.id },
      include: {
        comments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!item) {
      return res.status(404).json({ message: 'Media item not found.' })
    }

    return res.json({ item })
  } catch (err) {
    return next(err)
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
      include: { media: true },
      orderBy: { updatedAt: 'desc' },
    })

    return res.json({ items: records })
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
      progressPercent = 55,
      badge = '1080p SUB',
      meta = 'Episode 1',
    } = req.body || {}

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
    const content = String(req.body?.content || '').trim()
    const unitLabel = String(req.body?.unitLabel || 'Episode 1').trim()
    const isSpoiler = Boolean(req.body?.isSpoiler)

    if (!content) {
      return res.status(400).json({ message: 'Comment content cannot be empty.' })
    }

    const comment = await prisma.mediaComment.create({
      data: {
        mediaId,
        userId: req.auth.userId,
        authorName: req.auth.fullName || 'Anime Explorer',
        unitLabel,
        content,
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
