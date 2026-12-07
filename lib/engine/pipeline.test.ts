import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { structureSignature } from "@/lib/engine/pipeline"

describe("structure signature", () => {
  it("ignores paint-only fields", () => {
    const config = defaultConfig()
    const painted = {
      ...config,
      appearance: {
        ...config.appearance,
        palette: "neon",
        contrast: 0.2,
        saturation: 0.2,
        grain: 0.8,
        glow: 0.7,
        warp: 0.6,
        invert: true,
        transparent: true,
        colors: ["#ff00aa"],
      },
      motion: {
        ...config.motion,
        speed: 1,
        paused: false,
        rotate: true,
        breathe: true,
        colorCycle: true,
        wave: true,
        pulse: true,
        evolve: true,
      },
      geometry: { ...config.geometry, thickness: 0.9 },
      symmetry: { ...config.symmetry, mode: "horizontal" as const, angle: 40 },
    }

    expect(structureSignature(painted)).toBe(structureSignature(config))
    expect(
      structureSignature({
        ...config,
        fusion: { family: "voronoi", blend: 0.2 },
      }),
    ).toBe(
      structureSignature({
        ...config,
        fusion: { family: "voronoi", blend: 0.9 },
      }),
    )
    expect(structureSignature({ ...config, solver: "wfc" })).not.toBe(structureSignature(config))
    expect(
      structureSignature({ ...config, fusion: { family: "orbital", blend: 0.4 } }),
    ).not.toBe(structureSignature(config))
    expect(
      structureSignature({
        ...config,
        geometry: { ...config.geometry, curvature: 0.1 },
      }),
    ).not.toBe(structureSignature(config))
  })
})
