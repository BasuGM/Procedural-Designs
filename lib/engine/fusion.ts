import { parseArtworkConfig, type ArtworkConfig } from "@/lib/config/schema"
import { getPaintFrame, setPaintContext } from "@/lib/engine/paint-context"
import { getEngine } from "@/lib/engine/registry"
import type { Geometry } from "@/lib/engine/types"

/** Partner piece. Fusion stays null so painting cannot recurse. */
export function partnerConfig(config: ArtworkConfig): ArtworkConfig | null {
  if (!config.fusion) return null
  const family = config.fusion.family
  const solver = family === "labyrinth" || family === "circuitry" ? config.solver : "direct"
  return parseArtworkConfig({
    ...config,
    family,
    solver,
    fusion: null,
  })
}

export function paintFusion(
  ctx: CanvasRenderingContext2D,
  overlay: Geometry,
  config: ArtworkConfig,
  width: number,
  height: number,
) {
  const partner = partnerConfig(config)
  if (!partner || !config.fusion || config.fusion.blend <= 0.001) return
  const previous = getPaintFrame()
  setPaintContext({
    frame: {
      time: previous?.time ?? 0,
      reduced: previous?.reduced ?? true,
      deferEffects: previous?.deferEffects,
      compositing: true,
      blend: config.fusion.blend,
    },
    motion: config.motion,
  })
  try {
    getEngine(partner.family).paint(ctx, overlay, partner, width, height)
  } finally {
    setPaintContext(previous ? { frame: previous, motion: config.motion } : undefined)
  }
}
