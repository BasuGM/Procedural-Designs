import type { ArtworkConfig } from "@/lib/config/schema"
import {
  deleteFavorite,
  deletePalette,
  deleteRecent,
  favoriteId,
  hasFavorite,
  paletteRecord,
  putFavorite,
  putPalette,
  readSaved,
  rememberRecent,
} from "@/lib/saved/db"
import { emptySaved, type FavoriteRecord, type SavedSnapshot } from "@/lib/saved/types"

export { favoriteId }

let revision = 0
const listeners = new Set<() => void>()
let recentTimer: ReturnType<typeof setTimeout> | undefined
let pendingRecent: ArtworkConfig | undefined
let lastRecentId = ""

export function getSavedRevision(): number {
  return revision
}

export function subscribeSaved(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function bump() {
  revision += 1
  for (const listener of listeners) listener()
}

export async function loadSaved(): Promise<SavedSnapshot> {
  if (typeof indexedDB === "undefined") return emptySaved
  try {
    return await readSaved()
  } catch {
    return emptySaved
  }
}

export async function toggleFavorite(record: FavoriteRecord): Promise<boolean> {
  const id = record.id || favoriteId(record.config)
  const exists = await hasFavorite(id)
  if (exists) await deleteFavorite(id)
  else await putFavorite({ ...record, id })
  bump()
  return !exists
}

export async function removeFavorite(id: string): Promise<void> {
  await deleteFavorite(id)
  bump()
}

export async function removeRecent(id: string): Promise<void> {
  await deleteRecent(id)
  bump()
}

export async function savePalette(name: string, colors: readonly string[]): Promise<void> {
  const record = paletteRecord(name, colors)
  if (record.colors.length === 0) return
  await putPalette(record)
  bump()
}

export async function removePalette(id: string): Promise<void> {
  await deletePalette(id)
  bump()
}

export function scheduleRecent(config: ArtworkConfig) {
  if (typeof indexedDB === "undefined") return
  pendingRecent = config
  clearTimeout(recentTimer)
  recentTimer = setTimeout(() => {
    const next = pendingRecent
    if (!next) return
    const id = favoriteId(next)
    if (id === lastRecentId) return
    lastRecentId = id
    void rememberRecent(next).then(() => bump())
  }, 800)
}
