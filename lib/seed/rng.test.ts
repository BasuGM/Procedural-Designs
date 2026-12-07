import { describe, expect, it } from "vitest"
import { createRng, hashSeed, splitmix32 } from "@/lib/seed/rng"

function sequence(seed: string) {
  const rng = createRng(seed)
  return [rng(), rng(), rng(), rng()]
}

describe("seeded rng", () => {
  it("hashes a string with FNV-1a and mixes it", () => {
    const hashed = hashSeed("entropy")
    expect(hashed).toBe(hashSeed("entropy"))
    expect(splitmix32(hashed)).toBe(splitmix32(hashed))
    expect(hashed).not.toBe(hashSeed("entropy!"))
  })

  it("replays the same stream for the same seed", () => {
    expect(sequence("alpha")).toEqual(sequence("alpha"))
    expect(sequence("alpha")).not.toEqual(sequence("beta"))
  })
})
