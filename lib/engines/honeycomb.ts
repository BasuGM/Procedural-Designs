import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { domainWarp } from "@/lib/engine/noise"
import { hashToUnit } from "@/lib/seed/rng"
import type { Point } from "@/lib/engine/voronoi"

function hex(cx: number, cy: number, radius: number): Point[] {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index)
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius }
  })
}

export function generateHoneycomb(config: ArtworkConfig) {
  const radius = 0.045 + (1 - config.geometry.density) * 0.07
  const xStep = radius * 1.5
  const yStep = Math.sqrt(3) * radius
  const warp = config.geometry.distortion * (0.04 + radius * 0.8)
  const polygons = []
  let column = 0
  for (let x = -xStep; x <= 1 + xStep; x += xStep) {
    const yOffset = column % 2 === 0 ? 0 : yStep / 2
    for (let y = -yStep + yOffset; y <= 1 + yStep; y += yStep) {
      const center = domainWarp(
        config.seed,
        x * (1 + config.geometry.flow * 0.35),
        y * (1 + config.geometry.flow * 0.35),
        warp,
      )
      const points = hex(center.x, center.y, radius * (0.86 + hashToUnit(config.seed, column, Math.round(y * 100)) * 0.1)).map(
        (point) => domainWarp(config.seed, point.x, point.y, warp * 0.45),
      )
      const tint = hashToUnit(config.seed, Math.round(x * 50), Math.round(y * 50))
      const color = Math.floor(tint * 5)
      polygons.push(polygon(points, color, tint < config.geometry.layering))
    }
    column += 1
  }
  return meshGeometry("honeycomb", polygons)
}

export const honeycombEngine = createMeshEngine({
  id: "honeycomb",
  label: "Honeycomb",
  description: "A hex lattice, warped when distortion rises.",
  controls: ["density", "distortion", "flow", "layering", "thickness", "spacing", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateHoneycomb,
})
