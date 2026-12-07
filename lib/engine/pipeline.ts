import type { ArtworkConfig } from "@/lib/config/schema"
import { paintFusion, partnerConfig } from "@/lib/engine/fusion"
import { setPaintContext, type PaintFrame } from "@/lib/engine/paint-context"
import { getEngine } from "@/lib/engine/registry"
import { hashSeed } from "@/lib/seed/rng"
import type { Geometry } from "@/lib/engine/types"

/** Fields that change topology. Paint-only fields stay out of this key. */
export function structureSignature(config: ArtworkConfig): string {
  const geometry = config.geometry
  return JSON.stringify({
    family: config.family,
    seed: config.seed,
    density: geometry.density,
    complexity: geometry.complexity,
    chaos: geometry.chaos,
    curvature: geometry.curvature,
    spacing: geometry.spacing,
    rotation: geometry.rotation,
    scaleVariation: geometry.scaleVariation,
    distortion: geometry.distortion,
    flow: geometry.flow,
    layering: geometry.layering,
    count: config.symmetry.count,
    solver: config.solver,
    fusion: config.fusion?.family ?? null,
  })
}

export function usesWorker(config: ArtworkConfig): boolean {
  if (getEngine(config.family).heavy) return true
  return config.solver === "wfc" && (config.family === "labyrinth" || config.family === "circuitry")
}

export function generateArtwork(config: ArtworkConfig): Geometry {
  return getEngine(config.family).generate(config)
}

export function paintArtwork(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  config: ArtworkConfig,
  width: number,
  height: number,
  frame?: PaintFrame,
  overlay?: Geometry | null,
) {
  const partner = partnerConfig(config)
  const secondary = partner ? (overlay === undefined ? generateArtwork(partner) : overlay) : null
  setPaintContext({ frame, motion: config.motion })
  try {
    getEngine(config.family).paint(ctx, geometry, config, width, height)
    if (partner && secondary) paintFusion(ctx, secondary, config, width, height)
    if (!frame?.deferEffects && config.appearance.grain > 0.01) {
      applyGrain(ctx, config.appearance.grain, config.seed)
    }
  } finally {
    setPaintContext(undefined)
  }
}

function applyGrain(ctx: CanvasRenderingContext2D, amount: number, seed: string) {
  const canvas = ctx.canvas
  const width = canvas.width
  const height = canvas.height
  if (width < 2 || height < 2) return
  const transform = ctx.getTransform()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const strength = amount * 42
  const salt = hashSeed(seed)
  const stride = width * height > 2_000_000 ? 2 : 1
  for (let pixel = 0; pixel < width * height; pixel += stride) {
    let noise = (salt ^ Math.imul(pixel + 1, 0x9e3779b1)) >>> 0
    noise = Math.imul(noise ^ (noise >>> 16), 0x7feb352d)
    noise = Math.imul(noise ^ (noise >>> 15), 0x846ca68b)
    noise ^= noise >>> 16
    const delta = ((noise >>> 0) / 4294967295 - 0.5) * strength
    const offset = pixel * 4
    const red = data[offset] ?? 0
    const green = data[offset + 1] ?? 0
    const blue = data[offset + 2] ?? 0
    data[offset] = Math.max(0, Math.min(255, red + delta))
    data[offset + 1] = Math.max(0, Math.min(255, green + delta))
    data[offset + 2] = Math.max(0, Math.min(255, blue + delta))
  }
  ctx.putImageData(image, 0, 0)
  ctx.setTransform(transform)
}
