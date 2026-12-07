import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { generateTruchet } from "@/lib/engines/truchet"

describe("truchet", () => {
  it("reproduces the same tiles for a seed", () => {
    const config = defaultConfig("truchet")
    config.seed = "tile-test"
    config.geometry.density = 0.55
    config.geometry.chaos = 0.4

    const first = generateTruchet(config)
    const second = generateTruchet(config)

    expect(second).toEqual(first)
    expect(first.tiles).toHaveLength(first.cols * first.rows)
    expect(first.tiles.every((tile) => tile === 0 || tile === 1)).toBe(true)

    const other = generateTruchet({ ...config, seed: "tile-test-2" })
    expect(other.tiles).not.toEqual(first.tiles)
  })
})
