import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { createRng } from "@/lib/seed/rng"
import { surpriseConfig } from "@/lib/surprise"

describe("surprise", () => {
  it("keeps locked fields and changes the seed", () => {
    const config = defaultConfig("truchet")
    config.appearance.palette = "neon"
    config.locks = {
      family: true,
      geometry: true,
      symmetry: true,
      "appearance.palette": true,
    }

    const next = surpriseConfig(config, createRng("surprise-test"))

    expect(next.family).toBe(config.family)
    expect(next.geometry).toEqual(config.geometry)
    expect(next.symmetry).toEqual(config.symmetry)
    expect(next.appearance.palette).toBe("neon")
    expect(next.locks).toEqual(config.locks)
    expect(next.seed).not.toBe(config.seed)
  })
})
