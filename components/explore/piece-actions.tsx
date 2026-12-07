"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { GalleryPiece } from "@/lib/catalog"
import { studioPath, withBasePath } from "@/lib/config/url"
import { downloadPng } from "@/lib/export/raster"
import { generateArtwork } from "@/lib/engine/pipeline"
import { favoriteId, toggleFavorite } from "@/lib/saved/library"
import { useSavedSnapshot } from "@/components/saved/saved-provider"

export function PieceActions({
  piece,
  testId,
}: {
  piece: GalleryPiece
  testId?: string
}) {
  const snapshot = useSavedSnapshot()
  const saved = snapshot.favorites.some((entry) => entry.id === favoriteId(piece.config))
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${withBasePath(studioPath(piece.config))}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div data-testid={testId} className="flex flex-wrap items-center gap-0.5">
      <Button variant="ghost" size="xs" asChild>
        <Link href={studioPath(piece.config)}>Remix</Link>
      </Button>
      <Button type="button" variant="ghost" size="xs" onClick={() => void copyLink()}>
        {copied ? "Copied" : "Copy"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => downloadPng(generateArtwork(piece.config), piece.config, 1600, 1600)}
      >
        Download
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        aria-pressed={saved}
        onClick={() =>
          void toggleFavorite({
            id: favoriteId(piece.config),
            title: piece.title,
            config: piece.config,
            savedAt: Date.now(),
          })
        }
      >
        {saved ? "Saved" : "Save"}
      </Button>
    </div>
  )
}
