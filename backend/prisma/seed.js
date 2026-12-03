import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const prisma = new PrismaClient()

/**
 * Loads the canonical 20-title catalog directly from the frontend catalogData.ts
 * so Neon Lakebase Postgres stays 1:1 in sync with the React catalog without duplication.
 */
function loadCatalogItemsFromFrontend() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const tsPath = path.resolve(__dirname, '../../src/services/catalogData.ts')
  const raw = fs.readFileSync(tsPath, 'utf-8')

  const startMarker = 'export const CATALOG_ITEMS: MediaItem[] = ['
  const endMarker = 'export const DEFAULT_CONTINUE_WATCHING'
  const panelsMarker = 'const DEFAULT_MANGA_PANELS: MangaPagePanel[] = ['

  const panelsStart = raw.indexOf(panelsMarker)
  const itemsStart = raw.indexOf(startMarker)
  const itemsEnd = raw.indexOf(endMarker)

  if (panelsStart === -1 || itemsStart === -1 || itemsEnd === -1) {
    throw new Error('Could not parse CATALOG_ITEMS from src/services/catalogData.ts')
  }

  const panelsCode = raw
    .slice(panelsStart, itemsStart)
    .replace('const DEFAULT_MANGA_PANELS: MangaPagePanel[] =', 'const DEFAULT_MANGA_PANELS =')
  const itemsCode = raw
    .slice(itemsStart, itemsEnd)
    .replace('export const CATALOG_ITEMS: MediaItem[] =', 'const CATALOG_ITEMS =')

  const script = `${panelsCode}\n${itemsCode}\nCATALOG_ITEMS;`
  return vm.runInNewContext(script)
}

async function main() {
  console.log('🌱 Seeding Neon Lakebase Postgres with full 20-title Anime Sub catalog...')

  const passwordHash = await bcrypt.hash('Wibu2026!', 10)
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@wibu.dev' },
    update: {},
    create: {
      fullName: 'Wibu Explorer',
      email: 'demo@wibu.dev',
      passwordHash,
      provider: 'credentials',
    },
  })

  const catalogItems = loadCatalogItemsFromFrontend()
  for (const item of catalogItems) {
    const dbItem = {
      id: item.id,
      title: item.title,
      nativeTitle: item.nativeTitle,
      kind: item.kind,
      format: item.format,
      status: item.status,
      releaseYear: item.releaseYear,
      season: item.season,
      rating: item.rating,
      qualityBadge: item.qualityBadge,
      subCount: item.subCount,
      dubCount: item.dubCount,
      genres: item.genres,
      studio: item.studio,
      synopsis: item.synopsis,
      accentGradient: item.accentGradient,
      posterUrl: item.posterUrl,
      bannerUrl: item.bannerUrl,
      videoSource: item.videoSource,
      airingDay: item.airingDay,
      airingTimeJst: item.airingTimeJst,
      isSpotlight: Boolean(item.isSpotlight),
      spotlightRank: item.spotlightRank ?? null,
      spotlightLabel: item.spotlightLabel ?? null,
      trendingRank: item.trendingRank,
      latestRelease: item.latestRelease,
      episodes: item.episodes,
      mangaPages: item.mangaPages ?? null,
    }

    await prisma.mediaCatalog.upsert({
      where: { id: dbItem.id },
      update: dbItem,
      create: dbItem,
    })
  }

  await prisma.userWatchlistProgress.upsert({
    where: {
      userId_mediaId: {
        userId: demoUser.id,
        mediaId: 'solo-leveling-s2',
      },
    },
    update: {},
    create: {
      userId: demoUser.id,
      mediaId: 'solo-leveling-s2',
      inWatchlist: true,
      trackingStatus: 'watching',
      currentUnit: 14,
      progressPercent: 78,
      badge: '1080p SUB',
      meta: 'Episode 14 · 18:42 remaining',
    },
  })

  console.log(
    `✅ Neon Postgres seeded with ${catalogItems.length} anime & manga titles! Demo account: demo@wibu.dev / Wibu2026!`,
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
