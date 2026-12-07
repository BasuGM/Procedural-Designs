import type { Point } from "@/lib/engine/voronoi"

const PHI = (1 + Math.sqrt(5)) / 2

type Triangle = {
  kind: 0 | 1
  ax: number
  ay: number
  bx: number
  by: number
  cx: number
  cy: number
}

function subdivide(triangles: Triangle[]): Triangle[] {
  const next: Triangle[] = []
  for (const triangle of triangles) {
    if (triangle.kind === 0) {
      const px = triangle.ax + (triangle.bx - triangle.ax) / PHI
      const py = triangle.ay + (triangle.by - triangle.ay) / PHI
      next.push({
        kind: 0,
        ax: triangle.cx,
        ay: triangle.cy,
        bx: px,
        by: py,
        cx: triangle.bx,
        cy: triangle.by,
      })
      next.push({
        kind: 1,
        ax: px,
        ay: py,
        bx: triangle.cx,
        by: triangle.cy,
        cx: triangle.ax,
        cy: triangle.ay,
      })
      continue
    }
    const qx = triangle.bx + (triangle.ax - triangle.bx) / PHI
    const qy = triangle.by + (triangle.ay - triangle.by) / PHI
    const rx = triangle.bx + (triangle.cx - triangle.bx) / PHI
    const ry = triangle.by + (triangle.cy - triangle.by) / PHI
    next.push({
      kind: 1,
      ax: rx,
      ay: ry,
      bx: triangle.cx,
      by: triangle.cy,
      cx: triangle.ax,
      cy: triangle.ay,
    })
    next.push({
      kind: 1,
      ax: qx,
      ay: qy,
      bx: rx,
      by: ry,
      cx: triangle.bx,
      cy: triangle.by,
    })
    next.push({
      kind: 0,
      ax: rx,
      ay: ry,
      bx: qx,
      by: qy,
      cx: triangle.ax,
      cy: triangle.ay,
    })
  }
  return next
}

function wheel(turn: number): Triangle[] {
  const triangles: Triangle[] = []
  for (let index = 0; index < 10; index++) {
    const start = turn + (index * Math.PI) / 5
    const end = start + Math.PI / 5
    triangles.push({
      kind: index % 2 === 0 ? 0 : 1,
      ax: 0,
      ay: 0,
      bx: Math.cos(start),
      by: Math.sin(start),
      cx: Math.cos(end),
      cy: Math.sin(end),
    })
  }
  return triangles
}

export type PenroseTile = { kind: 0 | 1; points: Point[] }

/** Finite kite-and-dart inflation, normalized into the unit square. */
export function penroseTiles(depth: number, turn = 0): PenroseTile[] {
  let triangles = wheel(turn)
  const steps = Math.max(1, Math.min(4, Math.round(depth)))
  for (let step = 0; step < steps; step++) triangles = subdivide(triangles)

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const triangle of triangles) {
    for (const value of [triangle.ax, triangle.bx, triangle.cx]) {
      if (value < minX) minX = value
      if (value > maxX) maxX = value
    }
    for (const value of [triangle.ay, triangle.by, triangle.cy]) {
      if (value < minY) minY = value
      if (value > maxY) maxY = value
    }
  }
  const span = Math.max(maxX - minX, maxY - minY) || 1
  const pad = 0.04
  const mapX = (value: number) => pad + ((value - minX) / span) * (1 - pad * 2)
  const mapY = (value: number) => pad + ((value - minY) / span) * (1 - pad * 2)

  return triangles.map((triangle) => ({
    kind: triangle.kind,
    points: [
      { x: mapX(triangle.ax), y: mapY(triangle.ay) },
      { x: mapX(triangle.bx), y: mapY(triangle.by) },
      { x: mapX(triangle.cx), y: mapY(triangle.cy) },
    ],
  }))
}
