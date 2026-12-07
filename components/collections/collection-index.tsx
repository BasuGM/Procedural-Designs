"use client"

import Link from "next/link"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import { collections } from "@/lib/collections"

export function CollectionIndex() {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 pb-24">
      <p className="text-sm text-muted-foreground">Collections</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Curated studies</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Nine edited sets. Each piece still opens in the studio with its seed intact.
      </p>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => {
          const cover = collection.items[0]
          return (
            <Link key={collection.slug} href={`/collections/${collection.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                {cover ? <ArtworkPreview config={cover.config} className="absolute inset-0" /> : null}
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight">{collection.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{collection.description}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
