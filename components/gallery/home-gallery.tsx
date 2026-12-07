"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArtworkCard } from "@/components/gallery/artwork-card"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import { Button } from "@/components/ui/button"
import { catalog, featured, groups, type GroupId } from "@/lib/catalog"
import { collections } from "@/lib/collections"
import { defaultConfig } from "@/lib/config/schema"
import { studioPath } from "@/lib/config/url"
import { engines } from "@/lib/engine/registry"
import { freshSurprise } from "@/lib/surprise"

function CreateButton() {
  const router = useRouter()
  return (
    <Button
      type="button"
      size="lg"
      onClick={() => {
        router.push(studioPath(freshSurprise(defaultConfig())))
      }}
    >
      Create
    </Button>
  )
}

export function HomeGallery() {
  return (
    <div className="pb-20">
      <section className="mx-auto grid max-w-[1600px] items-end gap-10 px-5 pt-12 pb-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-16">
        <div>
          <p className="text-sm text-muted-foreground">Procedural geometric art</p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Play with chaos. Create with order.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Move a few controls and a new composition appears. Every piece has a seed, so the same artwork can be opened again.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CreateButton />
            <Button variant="outline" size="lg" asChild>
              <Link href={studioPath(featured.config)}>Remix featured</Link>
            </Button>
          </div>
        </div>
        <Link href={studioPath(featured.config)} className="group block">
          <div className="relative aspect-[5/4] overflow-hidden rounded-lg">
            <ArtworkPreview
              config={featured.config}
              eager
              testId="hero-canvas"
              className="absolute inset-0"
            />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-sm">{featured.title}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {engines.find((engine) => engine.id === featured.config.family)?.label}
            </p>
          </div>
        </Link>
      </section>

      <div className="mx-auto max-w-[1600px] px-5">
        <div className="scroll-fade flex gap-2 overflow-x-auto py-6">
          <span className="shrink-0 rounded-full bg-foreground px-3 py-1.5 text-sm text-background" aria-current="page">
            All
          </span>
          {engines.map((engine) => (
            <Link
              key={engine.id}
              href={`/explore?family=${engine.id}`}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              {engine.label}
            </Link>
          ))}
        </div>

        <div className="scroll-fade flex gap-4 overflow-x-auto pb-8">
          {collections.map((collection) => {
            const cover = collection.items[0]
            return (
              <Link key={collection.slug} href={`/collections/${collection.slug}`} className="w-56 shrink-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                  {cover ? <ArtworkPreview config={cover.config} className="absolute inset-0" /> : null}
                </div>
                <p className="mt-2 text-sm">{collection.title}</p>
              </Link>
            )
          })}
        </div>

        <div className="masonry">
          {catalog.map((item, index) => (
            <ArtworkCard key={item.id} item={item} eager={index < 6} />
          ))}
        </div>

        <div className="mt-8 space-y-12">
          {groups.map((group) => (
            <MoodRow key={group.id} groupId={group.id} title={group.title} description={group.description} />
          ))}
        </div>
      </div>
    </div>
  )
}

function MoodRow({
  groupId,
  title,
  description,
}: {
  groupId: GroupId
  title: string
  description: string
}) {
  const items = catalog.filter((item) => item.group === groupId)
  if (items.length === 0) return null

  return (
    <section>
      <div className="mb-4 max-w-lg">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="scroll-fade flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <ArtworkCard key={item.id} item={item} className="mb-0 w-56 shrink-0" />
        ))}
      </div>
    </section>
  )
}
