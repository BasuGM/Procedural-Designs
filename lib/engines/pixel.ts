import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { hashToUnit } from "@/lib/seed/rng"

function blocks(config: ArtworkConfig, count: number, originX: number, originY: number, span: number) {
  const gap = 0.08 + config.geometry.spacing * 0.55
  const cell = span / count
  const shapes = []
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      const roll = hashToUnit(config.seed, x + Math.round(originX * 20), y + Math.round(originY * 20))
      if (roll < config.geometry.chaos * 0.45) continue
      const inset = cell * gap * 0.5
      shapes.push(
        polygon(
          [
            { x: originX + x * cell + inset, y: originY + y * cell + inset },
            { x: originX + (x + 1) * cell - inset, y: originY + y * cell + inset },
            { x: originX + (x + 1) * cell - inset, y: originY + (y + 1) * cell - inset },
            { x: originX + x * cell + inset, y: originY + (y + 1) * cell - inset },
          ],
          Math.floor(roll * 6),
          true,
        ),
      )
    }
  }
  return shapes
}

export function generatePixel(config: ArtworkConfig) {
  const count = Math.round(5 + config.geometry.density * 16)
  const shapes = blocks(config, count, 0, 0, 1)
  if (config.geometry.layering > 0.35) {
    const inset = 0.18
    shapes.push(...blocks(config, Math.max(3, Math.round(count * 0.45)), inset, inset, 1 - inset * 2))
  }
  return meshGeometry("pixel", shapes)
}

export const pixelEngine = createMeshEngine({
  id: "pixel",
  label: "Pixel Mosaic",
  description: "Coarse blocks with a second mosaic layered in.",
  controls: ["density", "chaos", "spacing", "layering", "thickness", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generatePixel,
})
