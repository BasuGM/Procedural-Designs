"use client"

import Link from "next/link"
import { useEffect, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import { PieceCard } from "@/components/explore/piece-card"
import { PieceActions } from "@/components/explore/piece-actions"
import { decodeConfig, encodeConfig, studioPath } from "@/lib/config/url"
import { getEngine } from "@/lib/engine/registry"
import { relatedPieces } from "@/lib/explore/related"
import {
  getServerViewerSequence,
  getViewerSequence,
  subscribeViewerSequence,
} from "@/lib/explore/sequence"
import { closePieceHref, pieceHref } from "@/lib/explore/url"
import { useSyncExternalStore } from "react"

export function ArtworkViewer() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const pieceParam = searchParams.get("piece")
  const sequence = useSyncExternalStore(subscribeViewerSequence, getViewerSequence, getServerViewerSequence)
  const search = searchParams.toString()

  const opened = useMemo(() => (pieceParam ? decodeConfig(pieceParam) : null), [pieceParam])
  const related = useMemo(() => (opened ? relatedPieces(opened) : []), [opened])
  const sequenceIndex = opened
    ? sequence.findIndex((piece) => encodeConfig(piece.config) === pieceParam)
    : -1
  const list = sequenceIndex >= 0 ? sequence : related
  const index = sequenceIndex >= 0 ? sequenceIndex : related.findIndex((piece) => encodeConfig(piece.config) === pieceParam)
  const title =
    (index >= 0 ? list[index]?.title : undefined) ??
    (opened ? `${getEngine(opened.family).label} ${opened.seed}` : "")

  useEffect(() => {
    if (!opened) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        router.replace(closePieceHref(pathname, search), { scroll: false })
      }
      if (list.length < 2) return
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
      event.preventDefault()
      const current = index >= 0 ? index : 0
      const next =
        event.key === "ArrowRight"
          ? list[(current + 1) % list.length]
          : list[(current - 1 + list.length) % list.length]
      if (!next) return
      router.replace(pieceHref(pathname, search, next.config), { scroll: false })
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [index, list, opened, pathname, router, search])

  if (!opened || !pieceParam) return null

  const piece = {
    id: pieceParam,
    title,
    aspect: "square" as const,
    config: opened,
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 overflow-y-auto bg-background"
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-5 py-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            className="text-sm text-muted-foreground hover:text-foreground"
            onClick={() => router.replace(closePieceHref(pathname, search), { scroll: false })}
          >
            Close
          </button>
          <Link href={studioPath(opened)} className="text-sm">
            Open in studio
          </Link>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[880px] overflow-hidden rounded-lg">
          <ArtworkPreview config={opened} eager className="absolute inset-0" />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {getEngine(opened.family).label} · {opened.seed}
            </p>
          </div>
          <PieceActions piece={piece} testId="viewer-actions" />
        </div>
        <section>
          <h3 className="text-sm font-medium tracking-tight">Related</h3>
          <div className="scroll-fade mt-4 flex gap-4 overflow-x-auto pb-4">
            {related.map((item) => (
              <PieceCard
                key={item.id}
                piece={item}
                onOpen={(next) => router.push(pieceHref(pathname, search, next.config), { scroll: false })}
                className="w-56 shrink-0"
                testId="related-card"
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
