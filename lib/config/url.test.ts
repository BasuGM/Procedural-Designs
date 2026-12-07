import { describe, expect, it } from "vitest"
import { defaultConfig, parseArtworkConfig } from "@/lib/config/schema"
import { decodeConfig, encodeConfig } from "@/lib/config/url"

describe("config urls", () => {
  it("round-trips a configuration", () => {
    const config = defaultConfig("bauhaus")
    config.seed = "linen-2048"
    config.geometry.density = 0.42
    config.appearance.palette = "neon"
    config.locks = { family: true }

    expect(decodeConfig(encodeConfig(config))).toEqual(config)
  })

  it("falls back when the payload is unreadable", () => {
    expect(decodeConfig("%%%")).toEqual(defaultConfig())
  })

  it("opens a config saved before motion and the extra geometry fields", () => {
    const legacy = {
      family: "truchet",
      seed: "linen-2048",
      geometry: {
        density: 0.4,
        complexity: 0.2,
        chaos: 0.1,
        curvature: 0.8,
        thickness: 0.2,
        spacing: 0.2,
        rotation: 0,
        scaleVariation: 0.2,
      },
      symmetry: { mode: "none", count: 6, angle: 0 },
      appearance: { palette: "editorial", background: "palette", contrast: 0.5, opacity: 1 },
      preset: null,
      locks: {},
    }

    const parsed = parseArtworkConfig(legacy)

    expect(parsed.seed).toBe("linen-2048")
    expect(parsed.geometry.density).toBe(0.4)
    expect(parsed.geometry.distortion).toBe(defaultConfig().geometry.distortion)
    expect(parsed.appearance.saturation).toBe(1)
    expect(parsed.appearance.colors).toEqual([])
    expect(parsed.motion.paused).toBe(true)
    expect(parsed.solver).toBe("direct")
    expect(parsed.fusion).toBeNull()
    expect(parsed.appearance.warp).toBe(0)
  })
})
