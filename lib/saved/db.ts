import { parseArtworkConfig, type ArtworkConfig } from "@/lib/config/schema"
import { encodeConfig } from "@/lib/config/url"
import type { FavoriteRecord, PaletteRecord, RecentRecord, SavedSnapshot } from "@/lib/saved/types"
import { emptySaved } from "@/lib/saved/types"

const DB_NAME = "entropy"
const DB_VERSION = 1

type StoreName = "favorites" | "recent" | "palettes"

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains("favorites")) db.createObjectStore("favorites", { keyPath: "id" })
      if (!db.objectStoreNames.contains("recent")) db.createObjectStore("recent", { keyPath: "id" })
      if (!db.objectStoreNames.contains("palettes")) db.createObjectStore("palettes", { keyPath: "id" })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

async function withStore<T>(
  name: StoreName,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => Promise<T>,
): Promise<T> {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(name, mode)
    const done = transactionDone(transaction)
    const result = await run(transaction.objectStore(name))
    await done
    return result
  } finally {
    db.close()
  }
}

export function favoriteId(config: ArtworkConfig): string {
  return encodeConfig(parseArtworkConfig(config))
}

function normalizeFavorite(value: FavoriteRecord): FavoriteRecord {
  return {
    id: value.id,
    title: value.title,
    config: parseArtworkConfig(value.config),
    savedAt: value.savedAt,
  }
}

function normalizeRecent(value: RecentRecord): RecentRecord {
  return {
    id: value.id,
    config: parseArtworkConfig(value.config),
    savedAt: value.savedAt,
  }
}

const HEX = /^#(?:[0-9a-fA-F]{6})$/

export function paletteRecord(name: string, colors: readonly string[]): PaletteRecord {
  const next = colors.map((color) => color.toLowerCase()).filter((color) => HEX.test(color)).slice(0, 8)
  return {
    id: next.join("-"),
    name: name.trim().slice(0, 40) || "Custom",
    colors: next,
    savedAt: Date.now(),
  }
}

export async function readSaved(): Promise<SavedSnapshot> {
  if (typeof indexedDB === "undefined") return emptySaved
  const db = await openDatabase()
  try {
    const transaction = db.transaction(["favorites", "recent", "palettes"], "readonly")
    const favoritesRequest = transaction.objectStore("favorites").getAll()
    const recentRequest = transaction.objectStore("recent").getAll()
    const palettesRequest = transaction.objectStore("palettes").getAll()
    const done = transactionDone(transaction)
    const favorites = await requestToPromise(favoritesRequest)
    const recent = await requestToPromise(recentRequest)
    const palettes = await requestToPromise(palettesRequest)
    await done
    return {
      favorites: (favorites as FavoriteRecord[])
        .map(normalizeFavorite)
        .sort((a, b) => b.savedAt - a.savedAt),
      recent: (recent as RecentRecord[]).map(normalizeRecent).sort((a, b) => b.savedAt - a.savedAt),
      palettes: (palettes as PaletteRecord[]).sort((a, b) => b.savedAt - a.savedAt),
    }
  } finally {
    db.close()
  }
}

export async function putFavorite(record: FavoriteRecord): Promise<void> {
  const next = normalizeFavorite(record)
  await withStore("favorites", "readwrite", async (store) => {
    await requestToPromise(store.put(next))
  })
}

export async function deleteFavorite(id: string): Promise<void> {
  await withStore("favorites", "readwrite", async (store) => {
    await requestToPromise(store.delete(id))
  })
}

export async function hasFavorite(id: string): Promise<boolean> {
  return withStore("favorites", "readonly", async (store) => {
    const found = await requestToPromise(store.get(id))
    return Boolean(found)
  })
}

export async function rememberRecent(config: ArtworkConfig): Promise<void> {
  const parsed = parseArtworkConfig(config)
  const record: RecentRecord = {
    id: favoriteId(parsed),
    config: parsed,
    savedAt: Date.now(),
  }
  await withStore("recent", "readwrite", async (store) => {
    await requestToPromise(store.put(record))
  })
  const saved = await readSaved()
  const extra = saved.recent.slice(24)
  await Promise.all(extra.map((entry) => withStore("recent", "readwrite", async (store) => {
    await requestToPromise(store.delete(entry.id))
  })))
}

export async function deleteRecent(id: string): Promise<void> {
  await withStore("recent", "readwrite", async (store) => {
    await requestToPromise(store.delete(id))
  })
}

export async function putPalette(record: PaletteRecord): Promise<void> {
  if (record.colors.length === 0) return
  await withStore("palettes", "readwrite", async (store) => {
    await requestToPromise(store.put(record))
  })
}

export async function deletePalette(id: string): Promise<void> {
  await withStore("palettes", "readwrite", async (store) => {
    await requestToPromise(store.delete(id))
  })
}
