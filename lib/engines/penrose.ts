import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { penroseTiles } from "@/lib/engine/penrose"
import { hashToUnit } from "@/lib/seed/rng"

export function generatePenrose(config: ArtworkConfig) {
  const depth = 2 + Math.round(config.geometry.complexity * 2)
  const turn = hashToUnit(config.seed, 3, 1) * Math.PI * 2
  const shear = config.geometry.distortion * 0.12
  const tiles = penroseTiles(depth, turn).map((tile, index) =>
    polygon(
      tile.points.map((point) => ({ x: point.x + point.y * shear, y: point.y })),
      tile.kind === 0 ? index % 2 : 2 + (index % 3),
      config.geometry.layering > 0.2,
    ),
  )
  return meshGeometry("penrose", tiles)
}

export const penroseEngine = createMeshEngine({
  id: "penrose",
  label: "Penrose",
  description: "Kites and darts from a finite inflation.",
  controls: ["complexity", "distortion", "layering", "thickness", "spacing", "rotation", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generatePenrose,
})
