import { CATALOG_ITEMS } from './catalogData'
import type { MediaItem } from '../types/catalog'

export function catalogApiUrl(path = '') {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '')
  return (configured || 'http://localhost:4000').replace(/\/api$/, '') + '/api/catalog' + path
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === 'object' && !Array.isArray(value)
}

export function reconcileCatalog(payload: unknown): MediaItem[] {
  if (!isRecord(payload) || payload.catalogSource !== 'repository' || !Array.isArray(payload.items)) return CATALOG_ITEMS
  // The backend can supply display fields for a known title. Routes, episode IDs
  // and playback are owned by the bundled catalog, including for older servers.
  const itemsById = new Map<string, Record<string, unknown>>()
  const duplicates = new Set<string>()
  for (const row of payload.items) {
    if (!isRecord(row) || typeof row.id !== 'string') continue
    if (itemsById.has(row.id)) duplicates.add(row.id)
    else itemsById.set(row.id, row)
  }

  return CATALOG_ITEMS.map(local => {
    const remote = itemsById.get(local.id)
    if (!remote || duplicates.has(local.id) || remote.kind !== local.kind || remote.format !== local.format) return local
    const displayText = (value: unknown, fallback: string) =>
      typeof value === 'string' && value.trim() && value.length <= 1000 ? value : fallback
    return {
      ...local,
      title: displayText(remote.title, local.title),
      nativeTitle: displayText(remote.nativeTitle, local.nativeTitle),
      studio: displayText(remote.studio, local.studio),
      synopsis: displayText(remote.synopsis, local.synopsis),
    }
  })
}

export async function loadCatalog(signal: AbortSignal): Promise<MediaItem[]> {
  try {
    const response = await fetch(catalogApiUrl(), { signal })
    if (response.ok) return reconcileCatalog(await response.json())
  } catch {
    // Local browse remains available when the backend cannot be reached.
  }
  return CATALOG_ITEMS
}
