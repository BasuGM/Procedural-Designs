import Link from "next/link"
import { ArtworkPreview } from "@/components/gallery/artwork-preview"
import type { Aspect, CatalogItem } from "@/lib/catalog"
import { studioPath } from "@/lib/config/url"
import { cn } from "@/lib/utils"

const aspectClass: Record<Aspect, string> = {
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  square: "aspect-square",
}

export function ArtworkCard({
  item,
  eager = false,
  className,
}: {
  item: CatalogItem
  eager?: boolean
  className?: string
}) {
  return (
    <article className={cn("masonry-item", className)}>
      <Link
        href={studioPath(item.config)}
        data-testid="artwork-card"
        data-seed={item.config.seed}
        className="group block"
      >
        <div className={cn("relative overflow-hidden rounded-md", aspectClass[item.aspect])}>
          <ArtworkPreview config={item.config} eager={eager} className="absolute inset-0" />
        </div>
        <div className="mt-2 flex min-w-0 items-baseline justify-between gap-3">
          <p className="min-w-0 truncate text-sm">{item.title}</p>
          <p className="shrink-0 font-mono text-[11px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
            Remix
          </p>
        </div>
      </Link>
    </article>
  )
}
