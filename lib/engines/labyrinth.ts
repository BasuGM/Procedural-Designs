import type { ArtworkConfig } from "@/lib/config/schema"
import { createMeshEngine, line, meshGeometry } from "@/lib/engine/mesh"
import { generateWfc } from "@/lib/engine/wfc"
import { createRng } from "@/lib/seed/rng"

export function generateLabyrinth(config: ArtworkConfig) {
  if (config.solver === "wfc") {
    const solved = generateWfc(config, "labyrinth")
    if (solved) return solved
  }
  const cols = Math.round(8 + config.geometry.density * 20)
  const rows = cols
  const rng = createRng(`${config.seed}:maze`)
  const visited = new Uint8Array(cols * rows)
  const openEast = Array.from({ length: rows }, () => Array<boolean>(cols - 1).fill(false))
  const openSouth = Array.from({ length: rows - 1 }, () => Array<boolean>(cols).fill(false))
  const stack = [0]
  visited[0] = 1
  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  while (stack.length > 0) {
    const cell = stack[stack.length - 1] ?? 0
    const x = cell % cols
    const y = Math.floor(cell / cols)
    const options = directions.filter(([dx, dy]) => {
      const nx = x + (dx ?? 0)
      const ny = y + (dy ?? 0)
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && visited[ny * cols + nx] === 0
    })
    if (options.length === 0) {
      stack.pop()
      continue
    }
    const choice = options[Math.floor(rng() * options.length)] ?? [1, 0]
    const dx = choice[0] ?? 0
    const dy = choice[1] ?? 0
    const nx = x + dx
    const ny = y + dy
    if (dx === 1) openEast[y]![x] = true
    if (dx === -1) openEast[y]![x - 1] = true
    if (dy === 1) openSouth[y]![x] = true
    if (dy === -1) openSouth[y - 1]![x] = true
    visited[ny * cols + nx] = 1
    stack.push(ny * cols + nx)
  }

  const lines = []
  const cell = 1 / cols
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x < cols; x++) {
      const boundary = y === 0 || y === rows
      const open = !boundary && openSouth[y - 1]?.[x]
      if (open || (!boundary && rng() < config.geometry.chaos * 0.22)) continue
      lines.push(
        line(
          [
            { x: x * cell, y: y * cell },
            { x: (x + 1) * cell, y: y * cell },
          ],
          0,
        ),
      )
    }
  }
  for (let x = 0; x <= cols; x++) {
    for (let y = 0; y < rows; y++) {
      const boundary = x === 0 || x === cols
      const open = !boundary && openEast[y]?.[x - 1]
      if (open || (!boundary && rng() < config.geometry.chaos * 0.22)) continue
      lines.push(
        line(
          [
            { x: x * cell, y: y * cell },
            { x: x * cell, y: (y + 1) * cell },
          ],
          0,
        ),
      )
    }
  }
  return meshGeometry("labyrinth", [], lines)
}

export const labyrinthEngine = createMeshEngine({
  id: "labyrinth",
  label: "Labyrinth",
  description: "One passage carved through a perfect maze.",
  controls: ["density", "chaos", "thickness", "spacing", "symmetryMode", "symmetryCount", "symmetryAngle"],
  generate: generateLabyrinth,
})
