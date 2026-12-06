import { Router } from 'express'
import {
  createMediaComment,
  deleteWatchlistItem,
  getCatalogItemById,
  getUserWatchlistAndProgress,
  likeMediaComment,
  listCatalog,
  listMediaComments,
  upsertWatchlistProgress,
} from '../controllers/catalog.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { getEpisodeMetadata } from '../services/tmdbEpisodes.js'
import { findCatalogItem } from '../media/catalog.js'

export const catalogRouter = Router()

// Catalog & Schedule APIs
catalogRouter.get('/catalog', listCatalog)
catalogRouter.get('/catalog/:id', getCatalogItemById)
catalogRouter.get('/catalog/:id/episodes', async (req, res) => {
  res.set('Cache-Control', 'no-store')
  if (!findCatalogItem(req.params.id)) return res.status(404).json({ status: 'unmapped' })
  return res.json(await getEpisodeMetadata(req.params.id))
})

// Watchlist & Continue Watching Progress APIs (Protected by JWT)
catalogRouter.get('/watchlist', requireAuth, getUserWatchlistAndProgress)
catalogRouter.put('/watchlist/:mediaId', requireAuth, upsertWatchlistProgress)
catalogRouter.delete('/watchlist/:mediaId', requireAuth, deleteWatchlistItem)

// Episode & Chapter Comments with Spoiler Guard
catalogRouter.get('/comments/:mediaId', listMediaComments)
catalogRouter.post('/comments/:mediaId', requireAuth, createMediaComment)
catalogRouter.post('/comments/:commentId/like', requireAuth, likeMediaComment)
