import type { ArtworkConfig } from "@/lib/config/schema"
import { beginPaint } from "@/lib/engine/frame"
import { withSymmetry } from "@/lib/engine/symmetry"
import type { Geometry, PatternEngine, TruchetGeometry } from "@/lib/engine/types"
import { inkColor } from "@/lib/palettes"
import { hashToUnit } from "@/lib/seed/rng"

function gridCount(density: number): number {
  return Math.round(4 + density * 22)
}

export function generateTruchet(config: ArtworkConfig): TruchetGeometry {
  const count = gridCount(config.geometry.density)
  const tiles: number[] = []
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      const ordered = (x + y) % 2
      const flip = hashToUnit(config.seed, x, y) < config.geometry.chaos
      tiles.push(flip ? 1 - ordered : ordered)
    }
  }
  return { kind: "truchet", cols: count, rows: count, tiles }
}

function strokeCurve(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cornerX: number,
  cornerY: number,
  curvature: number,
) {
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  if (curvature < 0.02) {
    ctx.lineTo(x2, y2)
  } else {
    ctx.quadraticCurveTo(
      midX + (cornerX - midX) * curvature,
      midY + (cornerY - midY) * curvature,
      x2,
      y2,
    )
  }
  ctx.stroke()
}

function paintTruchetTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  tile: number,
  curvature: number,
) {
  const topX = x + cell / 2
  const topY = y
  const leftX = x
  const leftY = y + cell / 2
  const rightX = x + cell
  const rightY = y + cell / 2
  const bottomX = x + cell / 2
  const bottomY = y + cell

  if (tile === 0) {
    strokeCurve(ctx, topX, topY, leftX, leftY, x, y, curvature)
    strokeCurve(ctx, bottomX, bottomY, rightX, rightY, x + cell, y + cell, curvature)
    return
  }
  strokeCurve(ctx, topX, topY, rightX, rightY, x + cell, y, curvature)
  strokeCurve(ctx, leftX, leftY, bottomX, bottomY, x, y + cell, curvature)
}

function paintTruchet(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  config: ArtworkConfig,
  width: number,
  height: number,
) {
  if (geometry.kind !== "truchet") return
  const frame = beginPaint(ctx, config, width, height)
  const cell = frame.size / geometry.cols
  ctx.lineWidth = Math.max(1.25, cell * (0.045 + config.geometry.thickness * 0.28))
  ctx.lineCap = "round"
  ctx.lineJoin = "round"

  withSymmetry(ctx, width, height, config.symmetry, () => {
    for (let y = 0; y < geometry.rows; y++) {
      for (let x = 0; x < geometry.cols; x++) {
        const tile = geometry.tiles[y * geometry.cols + x] ?? 0
        const accent = hashToUnit(config.seed, x, y) > 0.8 ? 1 : 0
        ctx.strokeStyle = inkColor(config.appearance, accent)
        paintTruchetTile(
          ctx,
          frame.ox + x * cell,
          frame.oy + y * cell,
          cell,
          tile,
          config.geometry.curvature,
        )
      }
    }
  })
  ctx.restore()
}

export const truchetEngine: PatternEngine = {
  id: "truchet",
  label: "Truchet",
  description: "Interconnected curves and flowing pathways.",
  controls: ["density", "chaos", "curvature", "thickness", "spacing", "rotation", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateTruchet,
  paint: paintTruchet,
}
