import type { ArtworkConfig } from "@/lib/config/schema"
import { domainWarp } from "@/lib/engine/noise"
import { circle, createMeshEngine, line, meshGeometry, polygon } from "@/lib/engine/mesh"
import { voronoiCell, type Point } from "@/lib/engine/voronoi"
import { createRng } from "@/lib/seed/rng"

function sitesFor(config: ArtworkConfig): Point[] {
  const rng = createRng(`${config.seed}:voronoi`)
  const count = Math.round(8 + config.geometry.density * 28)
  const warp = config.geometry.distortion * 0.16
  const sites: Point[] = []
  for (let index = 0; index < count; index++) {
    const warped = domainWarp(config.seed, 0.08 + rng() * 0.84, 0.08 + rng() * 0.84, warp)
    sites.push({
      x: Math.min(0.96, Math.max(0.04, warped.x + (rng() - 0.5) * config.geometry.flow * 0.08)),
      y: Math.min(0.96, Math.max(0.04, warped.y + (rng() - 0.5) * config.geometry.flow * 0.08)),
    })
  }
  return sites
}

export function generateVoronoi(config: ArtworkConfig) {
  const sites = sitesFor(config)
  const polygons = sites.flatMap((site, index) => {
    const cell = voronoiCell(site, sites)
    if (cell.length < 3) return []
    const filled = config.geometry.complexity > 0.15 && (index / sites.length) < config.geometry.complexity
    return [polygon(cell, index % 6, filled || config.geometry.chaos < 0.08)]
  })
  const marks =
    config.geometry.chaos > 0.45
      ? sites.map((site, index) =>
          line(circle(site.x, site.y, 0.012 + config.geometry.chaos * 0.02, 16), index % 4, true),
        )
      : []
  return meshGeometry("voronoi", polygons, marks)
}

export const voronoiEngine = createMeshEngine({
  id: "voronoi",
  label: "Voronoi",
  description: "Cells grown from scattered sites.",
  controls: ["density", "complexity", "chaos", "distortion", "flow", "thickness", "spacing", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateVoronoi,
})
