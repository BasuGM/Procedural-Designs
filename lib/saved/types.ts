import type { ArtworkConfig } from "@/lib/config/schema"

export type FavoriteRecord = {
  id: string
  title: string
  config: ArtworkConfig
  savedAt: number
}

export type RecentRecord = {
  id: string
  config: ArtworkConfig
  savedAt: number
}

export type PaletteRecord = {
  id: string
  name: string
  colors: string[]
  savedAt: number
}

export type SavedSnapshot = {
  favorites: FavoriteRecord[]
  recent: RecentRecord[]
  palettes: PaletteRecord[]
}

export const emptySaved: SavedSnapshot = {
  favorites: [],
  recent: [],
  palettes: [],
}
