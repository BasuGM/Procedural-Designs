import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, line, meshGeometry, polygon } from "@/lib/engine/mesh"
import type { Point } from "@/lib/engine/voronoi"
import { hashToUnit } from "@/lib/seed/rng"

function star(cx: number, cy: number, outer: number, inner: number, points: number, turn: number): Point[] {
  const path: Point[] = []
  const count = points * 2
  for (let index = 0; index < count; index++) {
    const radius = index % 2 === 0 ? outer : inner
    const angle = turn - Math.PI / 2 + (index * Math.PI) / points
    path.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius })
  }
  return path
}

export function generateIslamic(config: ArtworkConfig) {
  const cells = Math.round(3 + config.geometry.density * 5)
  const span = 1 / cells
  const points = 4 + Math.round(config.geometry.complexity * 4)
  const polygons = []
  const straps = []
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const cx = (column + 0.5) * span
      const cy = (row + 0.5) * span
      const outer = span * (0.34 + config.geometry.spacing * 0.08)
      const inner = outer * (0.38 + config.geometry.curvature * 0.2)
      const turn = hashToUnit(config.seed, column, row) * config.geometry.chaos * Math.PI
      polygons.push(polygon(star(cx, cy, outer, inner, points, turn), (row + column) % 5, false))
      const diamond = span * 0.16
      polygons.push(
        polygon(
          [
            { x: cx, y: cy - diamond },
            { x: cx + diamond, y: cy },
            { x: cx, y: cy + diamond },
            { x: cx - diamond, y: cy },
          ],
          (row * 2 + column) % 4,
          config.geometry.layering > 0.45,
        ),
      )
      if (column < cells - 1) {
        straps.push(
          line(
            [
              { x: cx + outer * 0.2, y: cy },
              { x: cx + span - outer * 0.2, y: cy },
            ],
            1,
          ),
        )
      }
      if (row < cells - 1) {
        straps.push(
          line(
            [
              { x: cx, y: cy + outer * 0.2 },
              { x: cx, y: cy + span - outer * 0.2 },
            ],
            2,
          ),
        )
      }
    }
  }
  return meshGeometry("islamic", polygons, straps)
}

export const islamicEngine = createMeshEngine({
  id: "islamic",
  label: "Islamic Geometry",
  description: "Stars and straps on a contact grid.",
  controls: ["density", "complexity", "curvature", "layering", "spacing", "thickness", "rotation", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateIslamic,
})
