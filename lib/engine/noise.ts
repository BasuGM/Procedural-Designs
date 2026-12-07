import { hashToUnit, mulberry32, splitmix32 } from "@/lib/seed/rng"

const F2 = 0.5 * (Math.sqrt(3) - 1)
const G2 = (3 - Math.sqrt(3)) / 6

const GRAD2: readonly (readonly [number, number])[] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

function buildPermutation(): Uint8Array {
  const values = Array.from({ length: 256 }, (_, index) => index)
  const rng = mulberry32(splitmix32(0x51e0a11e))
  for (let index = values.length - 1; index > 0; index--) {
    const swap = Math.floor(rng() * (index + 1))
    const current = values[index] ?? 0
    values[index] = values[swap] ?? 0
    values[swap] = current
  }
  const perm = new Uint8Array(512)
  for (let index = 0; index < 512; index++) perm[index] = values[index & 255] ?? 0
  return perm
}

const perm = buildPermutation()

function rawSimplex(x: number, y: number): number {
  const skew = (x + y) * F2
  const originI = Math.floor(x + skew)
  const originJ = Math.floor(y + skew)
  const unskew = (originI + originJ) * G2
  const x0 = x - (originI - unskew)
  const y0 = y - (originJ - unskew)
  const i1 = x0 > y0 ? 1 : 0
  const j1 = x0 > y0 ? 0 : 1
  const x1 = x0 - i1 + G2
  const y1 = y0 - j1 + G2
  const x2 = x0 - 1 + 2 * G2
  const y2 = y0 - 1 + 2 * G2
  const ii = originI & 255
  const jj = originJ & 255

  const corner = (dx: number, dy: number, gi: number, gj: number) => {
    let weight = 0.5 - dx * dx - dy * dy
    if (weight < 0) return 0
    weight *= weight
    const gradient = GRAD2[(perm[ii + gi + (perm[jj + gj] ?? 0)] ?? 0) & 7] ?? GRAD2[0]
    return weight * weight * ((gradient[0] ?? 0) * dx + (gradient[1] ?? 0) * dy)
  }

  return 70 * (corner(x0, y0, 0, 0) + corner(x1, y1, i1, j1) + corner(x2, y2, 1, 1))
}

/** Seeded 2D simplex noise in about [-1, 1]. */
export function simplex2(seed: string, x: number, y: number): number {
  const offsetX = hashToUnit(seed, 1, 0) * 64
  const offsetY = hashToUnit(seed, 0, 1) * 64
  return rawSimplex(x + offsetX, y + offsetY)
}

/** Pushes a point along two noise fields. Amount is in the same space as x and y. */
export function domainWarp(
  seed: string,
  x: number,
  y: number,
  amount: number,
): { x: number; y: number } {
  if (amount <= 0) return { x, y }
  return {
    x: x + simplex2(`${seed}:wx`, x, y) * amount,
    y: y + simplex2(`${seed}:wy`, x, y) * amount,
  }
}
