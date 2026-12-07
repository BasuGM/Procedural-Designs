import type { ArtworkConfig } from "@/lib/config/schema"
import { beginPaint } from "@/lib/engine/frame"
import { withSymmetry } from "@/lib/engine/symmetry"
import type { BauhausGeometry, BauhausShape, Geometry, PatternEngine } from "@/lib/engine/types"
import { inkColor } from "@/lib/palettes"
import { createRng } from "@/lib/seed/rng"

function clamp01(value: number): number {
  return Math.min(0.92, Math.max(0.08, value))
}

export function generateBauhaus(config: ArtworkConfig): BauhausGeometry {
  const rng = createRng(`${config.seed}:bauhaus`)
  const count = Math.round(3 + config.geometry.density * 13)
  const cols = Math.max(2, Math.ceil(Math.sqrt(count)))
  const margin = 0.1
  const cell = (1 - margin * 2) / cols
  const jitter = (1 - config.geometry.spacing) * cell * 0.42
  const shapes: BauhausShape[] = []

  for (let index = 0; index < count; index++) {
    const col = index % cols
    const row = Math.floor(index / cols)
    const roll = rng()
    const shape = roll < 0.36 ? "circle" : roll < 0.72 ? "rect" : "triangle"
    const base = 0.2 + (1 - config.geometry.density) * 0.08
    const scale = base * (0.72 + rng() * (0.35 + config.geometry.scaleVariation * 0.9))
    const wide = shape === "rect" && rng() > 0.42
    const rotationSteps = [0, Math.PI / 4, Math.PI / 2, -Math.PI / 12]
    const step = rotationSteps[Math.floor(rng() * rotationSteps.length)] ?? 0
    shapes.push({
      shape,
      x: clamp01(margin + col * cell + cell / 2 + (rng() - 0.5) * jitter),
      y: clamp01(margin + row * cell + cell / 2 + (rng() - 0.5) * jitter),
      w: wide ? scale * (1.35 + rng() * 0.8) : scale,
      h: wide ? scale * (0.22 + rng() * 0.28) : scale * (shape === "rect" ? 0.72 + rng() * 0.5 : 1),
      rotation: step * config.geometry.chaos + (rng() - 0.5) * config.geometry.chaos * 0.6,
      colorIndex: Math.floor(rng() * (2 + config.geometry.complexity * 2)),
      filled: rng() > 0.18,
    })
  }

  return { kind: "bauhaus", shapes }
}

function traceShape(ctx: CanvasRenderingContext2D, shape: BauhausShape, unit: number) {
  const width = shape.w * unit
  const height = shape.h * unit
  ctx.beginPath()
  if (shape.shape === "circle") {
    ctx.arc(0, 0, width / 2, 0, Math.PI * 2)
    return
  }
  if (shape.shape === "rect") {
    ctx.rect(-width / 2, -height / 2, width, height)
    return
  }
  ctx.moveTo(0, -height / 2)
  ctx.lineTo(width / 2, height / 2)
  ctx.lineTo(-width / 2, height / 2)
  ctx.closePath()
}

function paintBauhaus(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  config: ArtworkConfig,
  width: number,
  height: number,
) {
  if (geometry.kind !== "bauhaus") return
  const frame = beginPaint(ctx, config, width, height)
  const ordered = [...geometry.shapes].sort((a, b) => b.w * b.h - a.w * a.h)
  const line = Math.max(1.5, frame.size * (0.004 + config.geometry.thickness * 0.014))

  withSymmetry(ctx, width, height, config.symmetry, () => {
    for (const shape of ordered) {
      ctx.save()
      ctx.translate(frame.ox + shape.x * frame.size, frame.oy + shape.y * frame.size)
      ctx.rotate(shape.rotation)
      traceShape(ctx, shape, frame.size)
      const color = inkColor(config.appearance, shape.colorIndex)
      if (shape.filled) {
        ctx.fillStyle = color
        ctx.fill()
      } else {
        ctx.strokeStyle = color
        ctx.lineWidth = line
        ctx.stroke()
      }
      ctx.restore()
    }
  })
  ctx.restore()
}

export const bauhausEngine: PatternEngine = {
  id: "bauhaus",
  label: "Bauhaus",
  description: "Circles, bars, and triangles in bold balance.",
  controls: [
    "density",
    "complexity",
    "chaos",
    "thickness",
    "spacing",
    "scaleVariation",
    "rotation",
    "symmetryMode",
    "symmetryCount",
    "symmetryAngle",
  ],
  generate: generateBauhaus,
  paint: paintBauhaus,
}
