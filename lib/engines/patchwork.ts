import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { subdivideRect } from "@/lib/engine/subdivision"
import { createRng } from "@/lib/seed/rng"

export function generatePatchwork(config: ArtworkConfig) {
  const rng = createRng(`${config.seed}:patch`)
  const depth = 3 + Math.round(config.geometry.complexity * 3 + config.geometry.layering * 2)
  const rects = subdivideRect({ x: 0.04, y: 0.04, w: 0.92, h: 0.92 }, depth, rng)
  const gap = 0.004 + config.geometry.spacing * 0.012
  const polygons = rects.map((rect, index) => {
    const drop = rng() < config.geometry.chaos * 0.35
    return polygon(
      [
        { x: rect.x + gap, y: rect.y + gap },
        { x: rect.x + rect.w - gap, y: rect.y + gap },
        { x: rect.x + rect.w - gap, y: rect.y + rect.h - gap },
        { x: rect.x + gap, y: rect.y + rect.h - gap },
      ],
      Math.floor(rng() * 6),
      !drop && index % 7 !== 0,
    )
  })
  return meshGeometry("patchwork", polygons)
}

export const patchworkEngine = createMeshEngine({
  id: "patchwork",
  label: "Patchwork",
  description: "A quilt of recursive color blocks.",
  controls: ["complexity", "layering", "chaos", "spacing", "thickness", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generatePatchwork,
})
