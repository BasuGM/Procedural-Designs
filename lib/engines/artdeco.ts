import type { ArtworkConfig } from "@/lib/config/schema"
import { circle, createMeshEngine, line, meshGeometry, polygon } from "@/lib/engine/mesh"
import { subdivideRect } from "@/lib/engine/subdivision"
import { createRng } from "@/lib/seed/rng"

export function generateArtDeco(config: ArtworkConfig) {
  const rng = createRng(`${config.seed}:deco`)
  const depth = 2 + Math.round(config.geometry.layering * 3)
  const panels = subdivideRect({ x: 0.06, y: 0.06, w: 0.88, h: 0.88 }, depth, rng)
  const polygons = panels.map((panel, index) =>
    polygon(
      [
        { x: panel.x, y: panel.y },
        { x: panel.x + panel.w, y: panel.y },
        { x: panel.x + panel.w, y: panel.y + panel.h },
        { x: panel.x, y: panel.y + panel.h },
      ],
      index % 5,
      false,
    ),
  )
  const focus = panels[0] ?? { x: 0.2, y: 0.2, w: 0.6, h: 0.6 }
  const cx = focus.x + focus.w / 2
  const cy = focus.y + focus.h / 2
  const radius = Math.min(focus.w, focus.h) * 0.42
  const rays = Math.round(8 + config.geometry.complexity * 16)
  const burst = Array.from({ length: rays }, (_, index) => {
    const angle = (index / rays) * Math.PI * 2
    return line(
      [
        { x: cx, y: cy },
        { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius },
      ],
      index % 3,
    )
  })
  const chevrons = []
  const rows = 4 + Math.round(config.geometry.density * 4)
  for (let row = 0; row < rows; row++) {
    const y = 0.1 + (row / rows) * 0.8
    const points = []
    const steps = 8
    for (let step = 0; step <= steps; step++) {
      const x = 0.08 + (step / steps) * 0.84
      const peak = step % 2 === 0 ? -0.025 : 0.025
      points.push({ x, y: y + peak })
    }
    chevrons.push(line(points, row % 4))
  }
  polygons.push(polygon(circle(cx, cy, radius * 0.22, 28), 0, false))
  return meshGeometry("artdeco", polygons, [...burst, ...chevrons])
}

export const artDecoEngine = createMeshEngine({
  id: "artdeco",
  label: "Art Deco",
  description: "Panels, sunbursts, and chevrons.",
  controls: ["density", "complexity", "layering", "thickness", "spacing", "rotation", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateArtDeco,
})
