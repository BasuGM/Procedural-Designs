import type { ArtworkConfig, Family } from "@/lib/config/schema"
import { beginPaint, fitSquare } from "@/lib/engine/frame"
import { withSymmetry } from "@/lib/engine/symmetry"
import type {
  ControlId,
  MeshGeometry,
  MeshLine,
  MeshPoint,
  MeshPolygon,
  PatternEngine,
} from "@/lib/engine/types"
import { inkColor, invertHex, resolveBackground } from "@/lib/palettes"

export function meshGeometry(
  family: Family,
  polygons: MeshPolygon[],
  lines: MeshLine[] = [],
): MeshGeometry {
  return { kind: "mesh", family, polygons, lines }
}

export function circle(cx: number, cy: number, radius: number, steps = 40): MeshPoint[] {
  const points: MeshPoint[] = []
  for (let index = 0; index < steps; index++) {
    const angle = (index / steps) * Math.PI * 2
    points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius })
  }
  return points
}

export function polygon(points: MeshPoint[], colorIndex: number, filled: boolean): MeshPolygon {
  return { points, colorIndex, filled }
}

export function line(points: MeshPoint[], colorIndex: number, closed = false): MeshLine {
  return { points, colorIndex, closed }
}

function trace(ctx: CanvasRenderingContext2D, points: MeshPoint[], frame: { ox: number; oy: number; size: number }) {
  points.forEach((point, index) => {
    const x = frame.ox + point.x * frame.size
    const y = frame.oy + point.y * frame.size
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
}

export function paintMesh(
  ctx: CanvasRenderingContext2D,
  geometry: MeshGeometry,
  config: ArtworkConfig,
  width: number,
  height: number,
) {
  const frame = beginPaint(ctx, config, width, height)
  const stroke = Math.max(1, frame.size * (0.0035 + config.geometry.thickness * 0.02))
  ctx.lineJoin = "round"
  ctx.lineCap = "round"

  withSymmetry(ctx, width, height, config.symmetry, () => {
    for (const shape of geometry.polygons) {
      if (shape.points.length < 3) continue
      ctx.beginPath()
      trace(ctx, shape.points, frame)
      ctx.closePath()
      const color = inkColor(config.appearance, shape.colorIndex)
      if (shape.filled) {
        ctx.fillStyle = color
        ctx.fill()
      } else {
        ctx.strokeStyle = color
        ctx.lineWidth = stroke
        ctx.stroke()
      }
    }
    for (const path of geometry.lines) {
      if (path.points.length < 2) continue
      ctx.beginPath()
      trace(ctx, path.points, frame)
      if (path.closed) ctx.closePath()
      ctx.strokeStyle = inkColor(config.appearance, path.colorIndex)
      ctx.lineWidth = stroke
      ctx.stroke()
    }
  })
  ctx.restore()
}

function svgPoints(points: MeshPoint[], frame: { ox: number; oy: number; size: number }): string {
  return points
    .map((point) => `${(frame.ox + point.x * frame.size).toFixed(2)},${(frame.oy + point.y * frame.size).toFixed(2)}`)
    .join(" ")
}

export function meshToSvg(geometry: MeshGeometry, config: ArtworkConfig, width: number, height: number): string {
  const frame = fitSquare(width, height, config.geometry.spacing)
  const stroke = Math.max(1, frame.size * (0.0035 + config.geometry.thickness * 0.02))
  const parts: string[] = []
  for (const shape of geometry.polygons) {
    if (shape.points.length < 3) continue
    const color = inkColor(config.appearance, shape.colorIndex)
    parts.push(
      `<polygon points="${svgPoints(shape.points, frame)}" fill="${shape.filled ? color : "none"}" stroke="${shape.filled ? "none" : color}" stroke-width="${stroke.toFixed(2)}" stroke-linejoin="round"/>`,
    )
  }
  for (const path of geometry.lines) {
    if (path.points.length < 2) continue
    const color = inkColor(config.appearance, path.colorIndex)
    const tag = path.closed ? "polygon" : "polyline"
    parts.push(
      `<${tag} points="${svgPoints(path.points, frame)}" fill="none" stroke="${color}" stroke-width="${stroke.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`,
    )
  }
  const paper = config.appearance.transparent
    ? ""
    : `<rect width="100%" height="100%" fill="${
        config.appearance.invert
          ? invertHex(resolveBackground(config.appearance.palette, config.appearance.background))
          : resolveBackground(config.appearance.palette, config.appearance.background)
      }"/>`
  const drawing = parts.join("")
  const rotation =
    config.geometry.rotation === 0
      ? ""
      : `rotate(${config.geometry.rotation.toFixed(2)} ${width / 2} ${height / 2})`
  const copies = symmetryTransforms(config, width, height)
    .map((transform) => `<g transform="${[rotation, transform].filter(Boolean).join(" ")}">${drawing}</g>`)
    .join("")
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${paper}${copies}</svg>`
}

function symmetryTransforms(config: ArtworkConfig, width: number, height: number): string[] {
  const mode = config.symmetry.mode
  if (mode === "horizontal") return ["", `translate(0 ${height}) scale(1 -1)`]
  if (mode === "vertical" || mode === "bilateral") return ["", `translate(${width} 0) scale(-1 1)`]
  if (mode === "quadrant") {
    return [
      "",
      `translate(${width} 0) scale(-1 1)`,
      `translate(0 ${height}) scale(1 -1)`,
      `translate(${width} ${height}) scale(-1 -1)`,
    ]
  }
  if (mode === "rotational" || mode === "radial" || mode === "kaleidoscopic") {
    const copies = Math.max(2, Math.round(config.symmetry.count))
    const step = 360 / copies
    const turns = Array.from(
      { length: copies },
      (_, index) => `rotate(${(config.symmetry.angle + index * step).toFixed(2)} ${width / 2} ${height / 2})`,
    )
    if (mode !== "kaleidoscopic") return turns
    return turns.flatMap((turn) => [turn, `${turn} translate(${width / 2} ${height / 2}) scale(1 -1) translate(${-width / 2} ${-height / 2})`])
  }
  return [""]
}

export function createMeshEngine(options: {
  id: Family
  label: string
  description: string
  controls: readonly ControlId[]
  heavy?: boolean
  generate: (config: ArtworkConfig) => MeshGeometry
}): PatternEngine {
  return {
    id: options.id,
    label: options.label,
    description: options.description,
    controls: options.controls,
    heavy: options.heavy,
    generate: options.generate,
    paint: (ctx, geometry, config, width, height) => {
      if (geometry.kind !== "mesh" || geometry.family !== options.id) return
      paintMesh(ctx, geometry, config, width, height)
    },
    toSvg: (geometry, config, width, height) => {
      if (geometry.kind !== "mesh" || geometry.family !== options.id) return ""
      return meshToSvg(geometry, config, width, height)
    },
  }
}
