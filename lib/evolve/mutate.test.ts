import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { mutate, mutationOperators } from "@/lib/evolve/mutate"

describe("mutations", () => {
  it("repeats for the same seed, operator, and step", () => {
    const config = defaultConfig("truchet")
    for (const operator of mutationOperators) {
      expect(mutate(config, operator, 3)).toEqual(mutate(config, operator, 3))
    }
  })

  it("leaves a locked field unchanged", () => {
    const config = defaultConfig()
    config.locks = { "geometry.density": true, seed: true }
    expect(mutate(config, "density", 1).geometry.density).toBe(config.geometry.density)
    expect(mutate(config, "seed", 4).seed).toBe(config.seed)
    expect(mutate(config, "chaos", 2).geometry.chaos).not.toBe(config.geometry.chaos)
  })
})
