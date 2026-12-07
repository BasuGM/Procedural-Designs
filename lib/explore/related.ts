import type { Aspect, GalleryPiece } from "@/lib/catalog"
import { parseArtworkConfig, type ArtworkConfig } from "@/lib/config/schema"
import { createRng } from "@/lib/seed/rng"

const aspects: readonly Aspect[] = ["portrait", "landscape", "square"]

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function relatedConfigs(config: ArtworkConfig): ArtworkConfig[] {
  return Array.from({ length: 8 }, (_, index) => {
    const rng = createRng(`related:${config.seed}:${index}`)
    const geometry = { ...config.geometry }
    geometry.density = clamp01(geometry.density + (rng() - 0.5) * 0.16)
    geometry.chaos = clamp01(geometry.chaos + (rng() - 0.5) * 0.2)
    geometry.complexity = clamp01(geometry.complexity + (rng() - 0.5) * 0.16)
    geometry.rotation = (geometry.rotation + Math.round((rng() - 0.5) * 40) + 360) % 360
    return parseArtworkConfig({
      ...config,
      seed: `r${index}-${config.seed}`.slice(0, 80),
      family: config.family,
      geometry,
      appearance: { ...config.appearance, palette: config.appearance.palette },
      preset: null,
    })
  })
}

export function relatedPieces(config: ArtworkConfig): GalleryPiece[] {
  return relatedConfigs(config).map((related, index) => ({
    id: `related-${index}-${related.seed}`,
    title: `Variation ${index + 1}`,
    aspect: aspects[index % aspects.length] ?? "square",
    config: related,
  }))
}
