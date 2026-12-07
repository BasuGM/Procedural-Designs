"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import { useSavedSnapshot } from "@/components/saved/saved-provider"
import { Button } from "@/components/ui/button"
import type { ArtworkConfig } from "@/lib/config/schema"
import { studioPath } from "@/lib/config/url"
import { mutateChildren, mutationLabels, mutationOperators } from "@/lib/evolve/mutate"
import { getEngine } from "@/lib/engine/registry"
import { favoriteId, toggleFavorite } from "@/lib/saved/library"

export function EvolveTree({ initial }: { initial: ArtworkConfig }) {
  const [parent, setParent] = useState(initial)
  const [step, setStep] = useState(0)
  const [trail, setTrail] = useState<ArtworkConfig[]>([])
  const snapshot = useSavedSnapshot()
  const children = useMemo(() => mutateChildren(parent, step), [parent, step])
  const saved = snapshot.favorites.some((entry) => entry.id === favoriteId(parent))

  function choose(child: ArtworkConfig) {
    setTrail((current) => [...current, parent].slice(-8))
    setParent(child)
    setStep((current) => current + 1)
  }

  function jump(index: number) {
    const next = trail[index]
    if (!next) return
    setParent(next)
    setTrail((current) => current.slice(0, index))
    setStep(index)
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-5 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Evolve</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Nine mutations from one parent. Pick a child and branch again.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={saved ? "secondary" : "outline"} onClick={() => void toggleFavorite({
            id: favoriteId(parent),
            title: `${getEngine(parent.family).label} ${parent.seed}`,
            config: parent,
            savedAt: Date.now(),
          })}>
            {saved ? "Saved" : "Save"}
          </Button>
          <Button type="button" size="sm" asChild>
            <Link href={studioPath(parent)}>Open in studio</Link>
          </Button>
        </div>
      </header>

      {trail.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {trail.map((entry, index) => (
            <Button key={`${entry.seed}-${index}`} type="button" size="sm" variant="ghost" onClick={() => jump(index)}>
              {index + 1}. {entry.seed}
            </Button>
          ))}
        </div>
      ) : null}

      <article
        data-testid="evolve-parent"
        data-seed={parent.seed}
        data-step={step}
        className="grid gap-4 md:grid-cols-[minmax(0,28rem)_1fr] md:items-center"
      >
        <ArtworkPreview config={parent} eager className="aspect-square w-full" />
        <div className="space-y-1">
          <p className="text-sm font-medium">{getEngine(parent.family).label}</p>
          <p className="font-mono text-xs text-muted-foreground">{parent.seed}</p>
        </div>
      </article>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {children.map((child, index) => {
          const operator = mutationOperators[index] ?? "chaos"
          return (
            <article key={operator} data-testid="evolve-child" className="space-y-2">
              <button
                type="button"
                aria-label={`Choose ${mutationLabels[operator]}`}
                className="block w-full text-left"
                onClick={() => choose(child)}
              >
                <ArtworkPreview config={child} className="aspect-square w-full" />
              </button>
              <div className="flex min-w-0 items-center justify-between gap-2">
                <p className="min-w-0 truncate text-xs text-muted-foreground">{mutationLabels[operator]}</p>
                <Button type="button" size="sm" variant="ghost" className="shrink-0" asChild>
                  <Link href={studioPath(child)}>Studio</Link>
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
