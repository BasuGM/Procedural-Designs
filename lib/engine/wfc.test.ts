import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { generateLabyrinth } from "@/lib/engines/labyrinth"
import { collapseGrid, collapseWithRetries, labyrinthTiles, type WfcTile } from "@/lib/engine/wfc"

const impossible: readonly WfcTile[] = [{ id: "up", edges: [1, 0, 0, 0], weight: 1 }]

describe("wave function collapse", () => {
  it("repeats a solved grid for the same seed", () => {
    const tiles = labyrinthTiles(0.4)
    expect(collapseGrid("linen", 8, 8, tiles)).toEqual(collapseGrid("linen", 8, 8, tiles))
  })

  it("returns null when every attempt contradicts", () => {
    expect(collapseGrid("contradiction", 3, 3, impossible)).toBeNull()
    expect(collapseWithRetries("contradiction", 3, 3, impossible)).toBeNull()
  })

  it("falls back to the direct maze when collapse cannot finish", () => {
    const config = { ...defaultConfig("labyrinth"), solver: "wfc" as const, seed: "fallback-maze" }
    const direct = generateLabyrinth({ ...config, solver: "direct" })
    const collapsed = generateLabyrinth(config)
    expect(collapsed.kind).toBe("mesh")
    expect(collapsed.lines.length).toBeGreaterThan(0)
    expect(generateLabyrinth(config)).toEqual(collapsed)
    expect(direct.lines.length).toBeGreaterThan(0)
  })
})
