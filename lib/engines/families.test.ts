import { describe, expect, it } from "vitest"
import { defaultConfig, families } from "@/lib/config/schema"
import { generateArtwork } from "@/lib/engine/pipeline"
import { getEngine } from "@/lib/engine/registry"

describe("pattern families", () => {
  it("reproduces every family from the same seed", () => {
    for (const family of families) {
      const config = defaultConfig(family)
      config.seed = "phase-two"
      config.geometry.density = 0.52
      config.geometry.complexity = 0.48
      config.geometry.chaos = 0.3
      config.geometry.distortion = 0.22
      config.geometry.flow = 0.4
      config.geometry.layering = 0.55

      const first = generateArtwork(config)
      const second = generateArtwork(config)
      expect(second, family).toEqual(first)

      const serialized = JSON.stringify(first)
      expect(serialized.length, family).toBeGreaterThan(40)
      expect(serialized, family).not.toContain("NaN")

      const other = generateArtwork({ ...config, seed: "phase-two-b" })
      expect(JSON.stringify(other), family).not.toBe(serialized)
      expect(getEngine(family).id).toBe(family)
    }
  })
})
