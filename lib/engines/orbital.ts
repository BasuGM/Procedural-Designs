import type { ArtworkConfig } from "@/lib/config/schema"
import { circle, createMeshEngine, meshGeometry, polygon } from "@/lib/engine/mesh"
import { createRng } from "@/lib/seed/rng"

export function generateOrbital(config: ArtworkConfig) {
  const rng = createRng(`${config.seed}:orbital`)
  const rings = Math.round(3 + config.geometry.density * 8)
  const lines = []
  const moons = []
  for (let ring = 1; ring <= rings; ring++) {
    const radius = (ring / (rings + 1)) * (0.42 + config.geometry.flow * 0.06)
    const cx = 0.5 + (rng() - 0.5) * config.geometry.chaos * 0.12
    const cy = 0.5 + (rng() - 0.5) * config.geometry.chaos * 0.12
    lines.push({
      points: circle(cx, cy, radius, 56),
      colorIndex: ring % 5,
      closed: true,
    })
    const satellites = Math.round(3 + config.geometry.complexity * 10)
    for (let satellite = 0; satellite < satellites; satellite++) {
      const angle = (satellite / satellites) * Math.PI * 2 + ring * 0.4
      const size = (0.012 + rng() * 0.02) * (0.7 + config.geometry.scaleVariation)
      moons.push(
        polygon(circle(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, size, 20), satellite % 4, rng() > 0.35),
      )
    }
  }
  return meshGeometry("orbital", moons, lines)
}

export const orbitalEngine = createMeshEngine({
  id: "orbital",
  label: "Orbital",
  description: "Rings and the circles that cross them.",
  controls: ["density", "complexity", "chaos", "flow", "scaleVariation", "thickness", "spacing", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateOrbital,
})
