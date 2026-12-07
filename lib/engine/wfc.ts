import type { ArtworkConfig } from "@/lib/config/schema"
import { line, meshGeometry, polygon } from "@/lib/engine/mesh"
import type { MeshGeometry, MeshLine, MeshPolygon } from "@/lib/engine/types"
import { createRng } from "@/lib/seed/rng"

export type WfcTile = {
  id: string
  edges: readonly [number, number, number, number]
  weight: number
}

const ATTEMPTS = 4

export function wfcSize(density: number): number {
  return Math.min(24, Math.max(4, Math.round(6 + density * 18)))
}

function edgesMatch(left: number, right: number): boolean {
  return left === 9 || right === 9 || left === right
}

function pickWeighted(tiles: readonly WfcTile[], choices: readonly number[], rng: () => number): number | undefined {
  let total = 0
  for (const index of choices) total += Math.max(0.0001, tiles[index]?.weight ?? 1)
  let cursor = rng() * total
  for (const index of choices) {
    cursor -= Math.max(0.0001, tiles[index]?.weight ?? 1)
    if (cursor <= 0) return index
  }
  return choices[choices.length - 1]
}

export function collapseGrid(
  seed: string,
  cols: number,
  rows: number,
  tiles: readonly WfcTile[],
): number[] | null {
  if (tiles.length === 0 || cols < 1 || rows < 1) return null
  const rng = createRng(seed)
  const count = cols * rows
  const options = Array.from({ length: count }, () => tiles.map((_, index) => index))
  const collapsed = new Uint8Array(count)

  function compatible(own: number, direction: number, neighbor: number): boolean {
    const edge = tiles[own]?.edges[direction] ?? 0
    const opposite = tiles[neighbor]?.edges[(direction + 2) % 4] ?? 0
    return edgesMatch(edge, opposite)
  }

  function propagate(start: number): boolean {
    const stack = [start]
    const directions = [
      [0, -1, 0],
      [1, 0, 1],
      [0, 1, 2],
      [-1, 0, 3],
    ] as const
    while (stack.length > 0) {
      const cell = stack.pop() ?? 0
      const mine = options[cell] ?? []
      if (mine.length === 0) return false
      const x = cell % cols
      const y = Math.floor(cell / cols)
      for (const [dx, dy, direction] of directions) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
        const index = ny * cols + nx
        const current = options[index] ?? []
        const next = current.filter((tile) => mine.some((own) => compatible(own, direction, tile)))
        if (next.length === current.length) continue
        if (next.length === 0) return false
        options[index] = next
        stack.push(index)
      }
    }
    return true
  }

  for (let placed = 0; placed < count; placed++) {
    let best = -1
    let bestCount = Infinity
    for (let index = 0; index < count; index++) {
      if (collapsed[index]) continue
      const size = options[index]?.length ?? 0
      if (size === 0) return null
      if (size < bestCount) {
        bestCount = size
        best = index
      }
    }
    if (best < 0) break
    const choices = options[best] ?? []
    const pick = pickWeighted(tiles, choices, rng)
    if (pick === undefined) return null
    options[best] = [pick]
    collapsed[best] = 1
    if (!propagate(best)) return null
  }

  if (options.some((entry) => entry.length !== 1)) return null
  return options.map((entry) => entry[0] ?? 0)
}

export function collapseWithRetries(
  seed: string,
  cols: number,
  rows: number,
  tiles: readonly WfcTile[],
): number[] | null {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const attemptSeed = attempt === 0 ? seed : `${seed}:${attempt}`
    const grid = collapseGrid(attemptSeed, cols, rows, tiles)
    if (grid) return grid
  }
  return null
}

export type CollapseRun = {
  cells: (number | null)[]
  done: boolean
  failed: boolean
  step: () => void
}

/** One entropy pick per call. Used by the Learn collapse demo. */
export function createCollapse(seed: string, cols: number, rows: number, tiles: readonly WfcTile[]): CollapseRun {
  const rng = createRng(seed)
  const count = cols * rows
  const options = Array.from({ length: count }, () => tiles.map((_, index) => index))
  const cells: (number | null)[] = Array.from({ length: count }, () => null)
  const run: CollapseRun = {
    cells,
    done: false,
    failed: false,
    step: () => {
      if (run.done || run.failed) return
      let best = -1
      let bestCount = Infinity
      for (let index = 0; index < count; index++) {
        if (cells[index] !== null) continue
        const size = options[index]?.length ?? 0
        if (size === 0) {
          run.failed = true
          return
        }
        if (size < bestCount) {
          bestCount = size
          best = index
        }
      }
      if (best < 0) {
        run.done = true
        return
      }
      const choices = options[best] ?? []
      const pick = pickWeighted(tiles, choices, rng)
      if (pick === undefined) {
        run.failed = true
        return
      }
      options[best] = [pick]
      cells[best] = pick
      const stack = [best]
      const directions = [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3],
      ] as const
      while (stack.length > 0) {
        const cell = stack.pop() ?? 0
        const mine = options[cell] ?? []
        const x = cell % cols
        const y = Math.floor(cell / cols)
        for (const [dx, dy, direction] of directions) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
          const index = ny * cols + nx
          const current = options[index] ?? []
          const next = current.filter((tile) =>
            mine.some((own) => {
              const edge = tiles[own]?.edges[direction] ?? 0
              const opposite = tiles[tile]?.edges[(direction + 2) % 4] ?? 0
              return edgesMatch(edge, opposite)
            }),
          )
          if (next.length === current.length) continue
          if (next.length === 0) {
            run.failed = true
            return
          }
          options[index] = next
          if (next.length === 1 && cells[index] === null) {
            cells[index] = next[0] ?? null
          }
          stack.push(index)
        }
      }
      if (cells.every((cell) => cell !== null)) run.done = true
    },
  }
  return run
}

function scaled(tiles: readonly WfcTile[], chaos: number, busy: ReadonlySet<string>): WfcTile[] {
  const boost = 0.35 + chaos * 1.8
  return tiles.map((tile) => ({
    ...tile,
    weight: busy.has(tile.id) ? tile.weight * boost : tile.weight,
  }))
}

const labyrinthBase: readonly WfcTile[] = [
  { id: "empty", edges: [0, 0, 0, 0], weight: 0.4 },
  { id: "ns", edges: [1, 0, 1, 0], weight: 3 },
  { id: "ew", edges: [0, 1, 0, 1], weight: 3 },
  { id: "ne", edges: [1, 1, 0, 0], weight: 2 },
  { id: "nw", edges: [1, 0, 0, 1], weight: 2 },
  { id: "se", edges: [0, 1, 1, 0], weight: 2 },
  { id: "sw", edges: [0, 0, 1, 1], weight: 2 },
  { id: "teeN", edges: [1, 1, 0, 1], weight: 1 },
  { id: "teeE", edges: [1, 1, 1, 0], weight: 1 },
  { id: "teeS", edges: [0, 1, 1, 1], weight: 1 },
  { id: "teeW", edges: [1, 0, 1, 1], weight: 1 },
  { id: "cross", edges: [1, 1, 1, 1], weight: 0.7 },
  { id: "capN", edges: [1, 0, 0, 0], weight: 0.8 },
  { id: "capE", edges: [0, 1, 0, 0], weight: 0.8 },
  { id: "capS", edges: [0, 0, 1, 0], weight: 0.8 },
  { id: "capW", edges: [0, 0, 0, 1], weight: 0.8 },
]

const circuitryBase: readonly WfcTile[] = [
  { id: "empty", edges: [0, 0, 0, 0], weight: 2.4 },
  { id: "h", edges: [0, 1, 0, 1], weight: 3 },
  { id: "v", edges: [1, 0, 1, 0], weight: 3 },
  { id: "ne", edges: [1, 1, 0, 0], weight: 1.6 },
  { id: "nw", edges: [1, 0, 0, 1], weight: 1.6 },
  { id: "se", edges: [0, 1, 1, 0], weight: 1.6 },
  { id: "sw", edges: [0, 0, 1, 1], weight: 1.6 },
  { id: "teeN", edges: [1, 1, 0, 1], weight: 0.8 },
  { id: "teeE", edges: [1, 1, 1, 0], weight: 0.8 },
  { id: "teeS", edges: [0, 1, 1, 1], weight: 0.8 },
  { id: "teeW", edges: [1, 0, 1, 1], weight: 0.8 },
  { id: "cross", edges: [1, 1, 1, 1], weight: 0.5 },
  { id: "pad", edges: [9, 9, 9, 9], weight: 0.45 },
]

export function labyrinthTiles(chaos: number): WfcTile[] {
  return scaled(
    labyrinthBase,
    chaos,
    new Set(["teeN", "teeE", "teeS", "teeW", "cross", "ne", "nw", "se", "sw"]),
  )
}

export function circuitryTiles(chaos: number): WfcTile[] {
  return scaled(circuitryBase, chaos, new Set(["teeN", "teeE", "teeS", "teeW", "cross", "pad"]))
}

function wall(x1: number, y1: number, x2: number, y2: number) {
  return line(
    [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ],
    0,
  )
}

export function labyrinthMesh(tiles: readonly WfcTile[], cells: readonly number[], cols: number, rows: number): MeshGeometry {
  const lines: MeshLine[] = []
  const cell = 1 / cols
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const tile = tiles[cells[y * cols + x] ?? -1]
      if (!tile) continue
      const [north, east, south, west] = tile.edges
      if (north === 0) lines.push(wall(x * cell, y * cell, (x + 1) * cell, y * cell))
      if (west === 0) lines.push(wall(x * cell, y * cell, x * cell, (y + 1) * cell))
      if (y === rows - 1 && south === 0) lines.push(wall(x * cell, (y + 1) * cell, (x + 1) * cell, (y + 1) * cell))
      if (x === cols - 1 && east === 0) lines.push(wall((x + 1) * cell, y * cell, (x + 1) * cell, (y + 1) * cell))
    }
  }
  return meshGeometry("labyrinth", [], lines)
}

function square(x: number, y: number, radius: number) {
  return [
    { x: x - radius, y: y - radius },
    { x: x + radius, y: y - radius },
    { x: x + radius, y: y + radius },
    { x: x - radius, y: y + radius },
  ]
}

export function circuitryMesh(tiles: readonly WfcTile[], cells: readonly number[], cols: number, rows: number): MeshGeometry {
  const traces: MeshLine[] = []
  const pads: MeshPolygon[] = []
  const cell = 1 / cols
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const tile = tiles[cells[y * cols + x] ?? -1]
      if (!tile || tile.id === "empty") continue
      const cx = (x + 0.5) * cell
      const cy = (y + 0.5) * cell
      const [north, east, south, west] = tile.edges
      const stub = (open: number, px: number, py: number) => {
        if (open === 0) return
        traces.push(
          line(
            [
              { x: cx, y: cy },
              { x: px, y: py },
            ],
            0,
          ),
        )
      }
      stub(north, cx, y * cell)
      stub(east, (x + 1) * cell, cy)
      stub(south, cx, (y + 1) * cell)
      stub(west, x * cell, cy)
      if (tile.id === "pad") pads.push(polygon(square(cx, cy, cell * 0.16), 1, true))
    }
  }
  return meshGeometry("circuitry", pads, traces)
}

export function generateWfc(config: ArtworkConfig, family: "labyrinth" | "circuitry"): MeshGeometry | null {
  const cols = wfcSize(config.geometry.density)
  const tiles = family === "labyrinth" ? labyrinthTiles(config.geometry.chaos) : circuitryTiles(config.geometry.chaos)
  const cells = collapseWithRetries(`${config.seed}:wfc:${family}`, cols, cols, tiles)
  if (!cells) return null
  return family === "labyrinth" ? labyrinthMesh(tiles, cells, cols, cols) : circuitryMesh(tiles, cells, cols, cols)
}
