import { describe, expect, it } from "vitest"
import { defaultConfig } from "@/lib/config/schema"
import { useStudio } from "@/lib/store/studio"

describe("studio history", () => {
  it("undo returns the previous config", () => {
    const token = `undo-${Math.random()}`
    useStudio.getState().hydrate(defaultConfig("bauhaus"), token)
    const original = useStudio.getState().config.geometry.density
    useStudio.getState().setGeometry("density", 0.12)

    expect(useStudio.getState().config.geometry.density).toBeCloseTo(0.12)
    useStudio.getState().undo()
    expect(useStudio.getState().config.geometry.density).toBeCloseTo(original)
    useStudio.getState().redo()
    expect(useStudio.getState().config.geometry.density).toBeCloseTo(0.12)
  })
})
