import type { Rng } from "@/lib/seed/rng"

export type Rect = { x: number; y: number; w: number; h: number }

export function subdivideRect(rect: Rect, depth: number, rng: Rng, out: Rect[] = []): Rect[] {
  const tooSmall = rect.w < 0.07 || rect.h < 0.07
  if (depth <= 0 || tooSmall || (depth < 4 && rng() < 0.2)) {
    out.push(rect)
    return out
  }
  const cut = 0.32 + rng() * 0.36
  if (rect.w > rect.h) {
    const width = rect.w * cut
    subdivideRect({ ...rect, w: width }, depth - 1, rng, out)
    subdivideRect({ ...rect, x: rect.x + width, w: rect.w - width }, depth - 1, rng, out)
  } else {
    const height = rect.h * cut
    subdivideRect({ ...rect, h: height }, depth - 1, rng, out)
    subdivideRect({ ...rect, y: rect.y + height, h: rect.h - height }, depth - 1, rng, out)
  }
  return out
}
