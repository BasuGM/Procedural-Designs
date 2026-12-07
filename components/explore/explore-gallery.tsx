"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { PieceCard } from "@/components/explore/piece-card"
import type { GalleryPiece } from "@/lib/catalog"
import { engines } from "@/lib/engine/registry"
import {
  explorePage,
  parseExploreFilter,
  searchFacets,
  type ExploreFilter,
  type FacetKind,
} from "@/lib/explore/feed"
import { itemsInView, placeMasonry } from "@/lib/explore/masonry"
import { setViewerSequence } from "@/lib/explore/sequence"
import { pieceHref } from "@/lib/explore/url"
import { palettes } from "@/lib/palettes"
import { presets } from "@/lib/presets"
import { cn } from "@/lib/utils"

function filterFromParams(params: { get(name: string): string | null }): ExploreFilter {
  return parseExploreFilter(params)
}

export function ExploreGallery() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const key = `${searchParams.get("family") ?? ""}|${searchParams.get("mood") ?? ""}|${searchParams.get("palette") ?? ""}`
  const filter = useMemo(() => {
    const [family, mood, palette] = key.split("|")
    return filterFromParams({
      get(name) {
        if (name === "family") return family || null
        if (name === "mood") return mood || null
        if (name === "palette") return palette || null
        return null
      },
    })
  }, [key])
  const [pageCount, setPageCount] = useState(1)
  const [seenKey, setSeenKey] = useState(key)
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState({ width: 0, viewport: 0, top: 0, view: 800 })

  if (key !== seenKey) {
    setSeenKey(key)
    setPageCount(1)
  }

  const items = useMemo(() => {
    const next: GalleryPiece[] = []
    for (let page = 0; page < pageCount; page += 1) next.push(...explorePage(filter, page))
    return next
  }, [filter, pageCount])

  useEffect(() => {
    setViewerSequence(items)
  }, [items])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return

    const measure = () => {
      const rect = node.getBoundingClientRect()
      setFrame({
        width: rect.width,
        viewport: window.innerWidth,
        top: -rect.top,
        view: window.innerHeight,
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
    }
  }, [items.length, key])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || frame.width < 1) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setPageCount((count) => (count >= 40 ? count : count + 1))
      },
      { rootMargin: "900px" },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [frame.width, key, pageCount])

  const layout = useMemo(
    () => placeMasonry(items.map((item) => item.aspect), frame.width, frame.viewport),
    [frame.viewport, frame.width, items],
  )
  const visible = itemsInView(layout.placed, frame.top - frame.view, frame.top + frame.view * 2)
  const suggestions = searchFacets(query)

  function setFacet(kind: FacetKind, value?: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(kind, value)
    else params.delete(kind)
    params.delete("piece")
    const next = params.toString()
    router.replace(next ? `/explore?${next}` : "/explore", { scroll: false })
  }

  function openPiece(piece: GalleryPiece) {
    router.push(pieceHref("/explore", searchParams.toString(), piece.config), { scroll: false })
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 pb-24">
      <p className="text-sm text-muted-foreground">Discovery</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Explore</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        An endless wall of seeded compositions. Remix any piece in the studio, or save it on this device.
      </p>

      <label className="mt-8 block max-w-md">
        <span className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Search
        </span>
        <input
          value={query}
          aria-label="Search families, moods, and palettes"
          placeholder="Family, mood, or palette"
          onChange={(event) => setQuery(event.target.value)}
          className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
        />
      </label>
      {query.trim() && suggestions.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No matching family, mood, or palette.</p>
      ) : null}
      {suggestions.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((hit) => (
            <button
              key={`${hit.kind}-${hit.id}`}
              type="button"
              className="rounded-full bg-muted px-3 py-1.5 text-sm"
              onClick={() => {
                setFacet(hit.kind, hit.id)
                setQuery("")
              }}
            >
              {hit.label}
            </button>
          ))}
        </div>
      ) : null}

      <FilterRow label="Family">
        <FilterChip active={!filter.family} onClick={() => setFacet("family")}>
          All
        </FilterChip>
        {engines.map((engine) => (
          <FilterChip
            key={engine.id}
            active={filter.family === engine.id}
            onClick={() => setFacet("family", engine.id)}
          >
            {engine.label}
          </FilterChip>
        ))}
      </FilterRow>
      <FilterRow label="Mood">
        <FilterChip active={!filter.mood} onClick={() => setFacet("mood")}>
          All
        </FilterChip>
        {presets.map((preset) => (
          <FilterChip
            key={preset.id}
            active={filter.mood === preset.id}
            onClick={() => setFacet("mood", preset.id)}
          >
            {preset.label}
          </FilterChip>
        ))}
      </FilterRow>
      <FilterRow label="Palette">
        <FilterChip active={!filter.palette} onClick={() => setFacet("palette")}>
          All
        </FilterChip>
        {palettes.map((palette) => (
          <FilterChip
            key={palette.id}
            active={filter.palette === palette.id}
            onClick={() => setFacet("palette", palette.id)}
          >
            {palette.label}
          </FilterChip>
        ))}
      </FilterRow>

      <div ref={containerRef} className="relative mt-8 min-h-[70vh]" style={{ height: layout.height }}>
        {visible.map((placed) => {
          const piece = items[placed.index]
          if (!piece) return null
          return (
            <div
              key={piece.id}
              className="absolute"
              style={{ left: placed.x, top: placed.y, width: placed.width, height: placed.height }}
            >
              <PieceCard piece={piece} imageHeight={placed.imageHeight} onOpen={openPiece} />
            </div>
          )
        })}
        <div ref={sentinelRef} className="absolute right-0 left-0 h-px" style={{ top: layout.height }} />
      </div>
    </div>
  )
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <div className="scroll-fade mt-2 flex gap-2 overflow-x-auto pb-1">{children}</div>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors",
        active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}
