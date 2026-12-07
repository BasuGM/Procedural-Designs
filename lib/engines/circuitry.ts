import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, line, meshGeometry, polygon } from "@/lib/engine/mesh"
import { generateWfc } from "@/lib/engine/wfc"
import { createRng } from "@/lib/seed/rng"

export function generateCircuitry(config: ArtworkConfig) {
  if (config.solver === "wfc") {
    const solved = generateWfc(config, "circuitry")
    if (solved) return solved
  }
  const rng = createRng(`${config.seed}:circuit`)
  const grid = Math.round(8 + config.geometry.density * 14)
  const walks = Math.round(3 + config.geometry.complexity * 7)
  const steps = Math.round(8 + config.geometry.flow * 18)
  const traces = []
  const pads = []
  for (let walk = 0; walk < walks; walk++) {
    let x = Math.floor(rng() * grid)
    let y = Math.floor(rng() * grid)
    const points = [{ x: (x + 0.5) / grid, y: (y + 0.5) / grid }]
    let horizontal = rng() > 0.5
    for (let step = 0; step < steps; step++) {
      const hop = 1 + Math.floor(rng() * (1 + config.geometry.chaos * 2))
      if (horizontal) x = Math.min(grid - 1, Math.max(0, x + (rng() > 0.5 ? hop : -hop)))
      else y = Math.min(grid - 1, Math.max(0, y + (rng() > 0.5 ? hop : -hop)))
      horizontal = !horizontal
      points.push({ x: (x + 0.5) / grid, y: (y + 0.5) / grid })
    }
    traces.push(line(points, walk % 5))
    const start = points[0]
    const end = points[points.length - 1]
    if (start) pads.push(polygon(square(start.x, start.y, 0.012), walk % 4, true))
    if (end) pads.push(polygon(square(end.x, end.y, 0.012), walk % 4, true))
  }
  return meshGeometry("circuitry", pads, traces)
}

function square(x: number, y: number, radius: number) {
  return [
    { x: x - radius, y: y - radius },
    { x: x + radius, y: y - radius },
    { x: x + radius, y: y + radius },
    { x: x - radius, y: y + radius },
  ]
}

export const circuitryEngine = createMeshEngine({
  id: "circuitry",
  label: "Circuitry",
  description: "Orthogonal traces with pads at the joints.",
  controls: ["density", "complexity", "chaos", "flow", "thickness", "spacing", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateCircuitry,
})
