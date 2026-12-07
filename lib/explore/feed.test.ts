import { describe, expect, it } from "vitest"
import { exploreItem, explorePage } from "@/lib/explore/feed"
import { relatedConfigs } from "@/lib/explore/related"
import { defaultConfig } from "@/lib/config/schema"

describe("explore feed", () => {
  it("returns the same page for the same filter", () => {
    const filter = { family: "voronoi" as const, mood: "neon" as const, palette: "midnight" as const }
    expect(explorePage(filter, 0)).toEqual(explorePage(filter, 0))
  })

  it("keeps a family filter on every item", () => {
    const page = explorePage({ family: "honeycomb" }, 0)
    expect(page.length).toBe(24)
    expect(page.every((item) => item.config.family === "honeycomb")).toBe(true)
  })

  it("changes the seed for related pieces and keeps family and palette", () => {
    const source = exploreItem(3, { family: "islamic", palette: "earth" })
    const related = relatedConfigs(source.config)
    expect(related).toHaveLength(8)
    const seeds = new Set(related.map((config) => config.seed))
    expect(seeds.size).toBe(8)
    for (const config of related) {
      expect(config.family).toBe("islamic")
      expect(config.appearance.palette).toBe("earth")
      expect(config.seed).not.toBe(source.config.seed)
    }
  })

  it("relates a default config without dropping its palette", () => {
    const config = defaultConfig("bauhaus")
    const related = relatedConfigs(config)
    expect(related.every((entry) => entry.appearance.palette === "bauhaus")).toBe(true)
  })
})
