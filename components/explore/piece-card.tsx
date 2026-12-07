"use client"

import { useState } from "react"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import { PieceActions } from "@/components/explore/piece-actions"
import type { GalleryPiece } from "@/lib/catalog"
import { cn } from "@/lib/utils"

const aspectClass = {
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  square: "aspect-square",
} as const

export function PieceCard({
  piece,
  onOpen,
  imageHeight,
  className,
  testId = "explore-card",
}: {
  piece: GalleryPiece
  onOpen: (piece: GalleryPiece) => void
  imageHeight?: number
  className?: string
  testId?: string
}) {
  const [hover, setHover] = useState(false)

  return (
    <article
      data-testid={testId}
      data-family={piece.config.family}
      data-seed={piece.config.seed}
      className={cn("flex flex-col", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        aria-label={`Open ${piece.title}`}
        onClick={() => onOpen(piece)}
        className={cn("relative block w-full overflow-hidden rounded-md text-left", imageHeight ? "" : aspectClass[piece.aspect])}
        style={imageHeight ? { height: imageHeight } : undefined}
      >
        <ArtworkPreview config={piece.config} animate={hover} className="absolute inset-0" />
      </button>
      <div className="mt-2 min-w-0">
        <p data-testid="piece-title" className="truncate text-sm">
          {piece.title}
        </p>
        <PieceActions piece={piece} />
      </div>
    </article>
  )
}
