import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { generateBauhaus } from "@/lib/engines/bauhaus"

describe("bauhaus", () => {
  it("reproduces the same shape list for a seed", () => {
    const config = defaultConfig("bauhaus")
    config.seed = "poster"
    config.geometry.density = 0.6
    config.geometry.complexity = 0.7
    config.geometry.scaleVariation = 0.5

    const first = generateBauhaus(config)
    const second = generateBauhaus(config)

    expect(second.shapes).toEqual(first.shapes)
    expect(first.shapes.length).toBeGreaterThan(3)

    const other = generateBauhaus({ ...config, seed: "poster-b" })
    expect(other.shapes).not.toEqual(first.shapes)
  })
})
