import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { hashToUnit } from "@/lib/seed/rng"

export function generateOptical(config: ArtworkConfig) {
  const phase = hashToUnit(config.seed, 4, 9) * Math.PI * 2
  const rows = Math.round(8 + config.geometry.density * 16)
  const cols = Math.round(10 + config.geometry.density * 12)
  const brickH = 1 / rows
  const brickW = 1 / cols
  const polygons = []
  for (let row = 0; row < rows; row++) {
    const shift =
      (row % 2) * brickW * 0.5 +
      Math.sin(row * (0.35 + config.geometry.flow) + phase) * config.geometry.distortion * 0.05
    const bulge = 1 + Math.sin((row / rows) * Math.PI) * config.geometry.distortion * 0.18
    for (let column = -1; column < cols + 1; column++) {
      const x = column * brickW + shift
      const y = row * brickH
      const width = brickW * 0.92 * bulge
      const height = brickH * (0.72 + config.geometry.spacing * 0.2)
      polygons.push(
        polygon(
          [
            { x, y: y + (brickH - height) / 2 },
            { x: x + width, y: y + (brickH - height) / 2 },
            { x: x + width, y: y + (brickH + height) / 2 },
            { x, y: y + (brickH + height) / 2 },
          ],
          (column + row) % 2,
          true,
        ),
      )
    }
  }
  return meshGeometry("optical", polygons)
}

export const opticalEngine = createMeshEngine({
  id: "optical",
  label: "Optical Illusion",
  description: "Offset bands that seem to bend.",
  controls: ["density", "distortion", "flow", "spacing", "thickness", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateOptical,
})
