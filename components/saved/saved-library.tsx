"use client"

import Link from "next/link"
import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { PieceCard } from "@/components/explore/piece-card"
import { useSavedSnapshot } from "@/components/saved/saved-provider"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import type { GalleryPiece } from "@/lib/catalog"
import { defaultConfig, parseArtworkConfig } from "@/lib/config/schema"
import { studioPath } from "@/lib/config/url"
import { getEngine } from "@/lib/engine/registry"
import { pieceHref } from "@/lib/explore/url"
import { setViewerSequence } from "@/lib/explore/sequence"
import { removeFavorite, removePalette, removeRecent } from "@/lib/saved/library"
import { Button } from "@/components/ui/button"

export function SavedLibrary() {
  const snapshot = useSavedSnapshot()
  const router = useRouter()
  const searchParams = useSearchParams()
  const pieces: GalleryPiece[] = snapshot.favorites.map((favorite) => ({
    id: favorite.id,
    title: favorite.title,
    aspect: "square" as const,
    config: favorite.config,
  }))

  useEffect(() => {
    setViewerSequence(
      snapshot.favorites.map((favorite) => ({
        id: favorite.id,
        title: favorite.title,
        aspect: "square" as const,
        config: favorite.config,
      })),
    )
  }, [snapshot.favorites])

  return (
    <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 pb-24">
      <p className="text-sm text-muted-foreground">On this device</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Saved</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Favorites, recent studio edits, and palettes stay in this browser. No account.
      </p>

      <section className="mt-12">
        <h2 className="text-xl font-semibold tracking-tight">Favorites</h2>
        {pieces.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Saved pieces from Explore, Collections, and the studio will show up here.</p>
        ) : (
          <div className="masonry mt-6">
            {pieces.map((piece) => (
              <div key={piece.id} className="masonry-item">
                <PieceCard
                  piece={piece}
                  testId="saved-piece"
                  onOpen={(next) => router.push(pieceHref("/saved", searchParams.toString(), next.config), { scroll: false })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="mt-1"
                  onClick={() => void removeFavorite(piece.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold tracking-tight">Recent</h2>
        {snapshot.recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Edits in the studio will be listed here.</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {snapshot.recent.map((entry) => {
              const piece: GalleryPiece = {
                id: entry.id,
                title: `${getEngine(entry.config.family).label} ${entry.config.seed}`,
                aspect: "square",
                config: entry.config,
              }
              return (
                <div key={entry.id}>
                  <PieceCard
                    piece={piece}
                    onOpen={(next) =>
                      router.push(pieceHref("/saved", searchParams.toString(), next.config), { scroll: false })
                    }
                  />
                  <Button type="button" variant="ghost" size="xs" className="mt-1" onClick={() => void removeRecent(entry.id)}>
                    Remove
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold tracking-tight">Palettes</h2>
        {snapshot.palettes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Save a palette from the studio color controls to reuse it.</p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snapshot.palettes.map((palette) => {
              const config = parseArtworkConfig({
                ...defaultConfig(),
                seed: "saved-palette",
                appearance: { ...defaultConfig().appearance, colors: palette.colors },
              })
              return (
                <li key={palette.id} className="rounded-md border border-border p-3">
                  <div className="relative aspect-[5/2] overflow-hidden rounded-sm">
                    <ArtworkPreview config={config} className="absolute inset-0" />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm">{palette.name}</p>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant="ghost" size="xs" asChild>
                        <Link href={studioPath(config)}>Use</Link>
                      </Button>
                      <Button type="button" variant="ghost" size="xs" onClick={() => void removePalette(palette.id)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
