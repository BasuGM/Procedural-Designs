"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { PieceCard } from "@/components/explore/piece-card"
import type { Collection } from "@/lib/collections"
import { setViewerSequence } from "@/lib/explore/sequence"
import { pieceHref } from "@/lib/explore/url"

export function CollectionGallery({ collection }: { collection: Collection }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    setViewerSequence(collection.items)
  }, [collection.items])

  return (
    <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 pb-24">
      <p className="text-sm text-muted-foreground">Collection</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{collection.title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{collection.description}</p>
      <div className="masonry mt-10">
        {collection.items.map((piece) => (
          <PieceCard
            key={piece.id}
            piece={piece}
            className="masonry-item"
            onOpen={(next) =>
              router.push(pieceHref(`/collections/${collection.slug}`, searchParams.toString(), next.config), {
                scroll: false,
              })
            }
          />
        ))}
      </div>
    </div>
  )
}
