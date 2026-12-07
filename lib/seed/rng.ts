export type Rng = () => number

/** FNV-1a 32-bit hash of a string seed. */
export function hashSeed(seed: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** One SplitMix32 mix step. Spreads a hashed seed before the stream starts. */
export function splitmix32(seed: number): number {
  let mixed = (seed + 0x9e3779b9) >>> 0
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b)
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35)
  return (mixed ^ (mixed >>> 16)) >>> 0
}

/** mulberry32 stream. Each call returns a float in [0, 1). */
export function mulberry32(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

export function createRng(seed: string): Rng {
  return mulberry32(splitmix32(hashSeed(seed)))
}

/** Stable unit value for a grid cell. Independent of visit order. */
export function hashToUnit(seed: string, x: number, y: number): number {
  return splitmix32(hashSeed(`${seed}:${x}:${y}`)) / 4294967296
}

const SEED_WORDS = [
  "amber",
  "quartz",
  "linen",
  "orbit",
  "cedar",
  "nova",
  "petal",
  "flint",
  "harbor",
  "ivory",
  "maple",
  "opal",
  "river",
  "sable",
  "terra",
  "umber",
  "violet",
  "willow",
  "yarrow",
  "zephyr",
  "atlas",
  "bloom",
  "coral",
  "drift",
  "ember",
  "frost",
  "grove",
  "haze",
  "indigo",
  "juniper",
]

export function randomSeed(rng: Rng): string {
  const word = SEED_WORDS[Math.floor(rng() * SEED_WORDS.length)] ?? "entropy"
  const number = 1000 + Math.floor(rng() * 9000)
  return `${word}-${number}`
}
