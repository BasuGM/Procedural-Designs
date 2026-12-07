import type { ArtworkConfig } from "@/lib/config/schema"
import { beginPaint } from "@/lib/engine/frame"
import { stampRotations, withSymmetry } from "@/lib/engine/symmetry"
import type { Geometry, KaleidoscopeGeometry, PatternEngine } from "@/lib/engine/types"
import { inkColor } from "@/lib/palettes"
import { createRng } from "@/lib/seed/rng"

export function generateKaleidoscope(config: ArtworkConfig): KaleidoscopeGeometry {
  const rng = createRng(`${config.seed}:kaleidoscope`)
  const count = Math.max(2, config.symmetry.count)
  const wedge = (Math.PI * 2) / count
  const marks = Math.round(10 + config.geometry.density * 40)
  const spread = 0.28 + config.geometry.chaos * 0.7

  return {
    kind: "kaleidoscope",
    count,
    marks: Array.from({ length: marks }, () => {
      const roll = rng()
      const detail = 1.15 - config.geometry.complexity * 0.45
      return {
        shape: roll < 0.46 ? "circle" : roll < 0.78 ? "ring" : "bar",
        radius: 0.06 + Math.pow(rng(), 0.8) * 0.86,
        angle: (rng() - 0.5) * wedge * spread,
        size: (0.012 + rng() * 0.045) * detail * (0.7 + config.geometry.scaleVariation * 0.8),
        colorIndex: Math.floor(rng() * 5),
        rotation: (rng() - 0.5) * config.geometry.chaos * Math.PI,
      }
    }),
  }
}

function paintMark(
  ctx: CanvasRenderingContext2D,
  mark: KaleidoscopeGeometry["marks"][number],
  frameSize: number,
  originX: number,
  originY: number,
  line: number,
  color: string,
) {
  const distance = mark.radius * frameSize * 0.48
  const x = originX + Math.cos(mark.angle) * distance
  const y = originY + Math.sin(mark.angle) * distance
  const size = Math.max(1.5, mark.size * frameSize)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(mark.angle + mark.rotation)
  ctx.beginPath()
  if (mark.shape === "bar") {
    ctx.rect(-size * 1.8, -line / 2, size * 3.6, line)
    ctx.fillStyle = color
    ctx.fill()
  } else if (mark.shape === "ring") {
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = line
    ctx.stroke()
  } else {
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  ctx.restore()
}

function paintKaleidoscope(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  config: ArtworkConfig,
  width: number,
  height: number,
) {
  if (geometry.kind !== "kaleidoscope") return
  const frame = beginPaint(ctx, config, width, height)
  const line = Math.max(1.25, frame.size * (0.003 + config.geometry.thickness * 0.012))
  const originX = frame.ox + frame.size / 2
  const originY = frame.oy + frame.size / 2

  const drawWedge = () => {
    for (const mark of geometry.marks) {
      paintMark(
        ctx,
        mark,
        frame.size,
        originX,
        originY,
        line,
        inkColor(config.appearance, mark.colorIndex),
      )
    }
  }

  const mode = config.symmetry.mode
  if (mode === "none") drawWedge()
  else if (mode === "radial" || mode === "rotational") {
    stampRotations(ctx, width, height, geometry.count, config.symmetry.angle, drawWedge)
  } else if (mode === "kaleidoscopic") {
    stampRotations(ctx, width, height, geometry.count, config.symmetry.angle, () => {
      drawWedge()
      ctx.save()
      ctx.translate(width / 2, height / 2)
      ctx.scale(1, -1)
      ctx.translate(-width / 2, -height / 2)
      drawWedge()
      ctx.restore()
    })
  } else {
    withSymmetry(ctx, width, height, config.symmetry, drawWedge)
  }
  ctx.restore()
}

export const kaleidoscopeEngine: PatternEngine = {
  id: "kaleidoscope",
  label: "Kaleidoscope",
  description: "Marks repeated around a single center.",
  controls: [
    "density",
    "complexity",
    "chaos",
    "thickness",
    "scaleVariation",
    "rotation",
    "symmetryMode",
    "symmetryCount",
    "symmetryAngle",
  ],
  generate: generateKaleidoscope,
  paint: paintKaleidoscope,
}
