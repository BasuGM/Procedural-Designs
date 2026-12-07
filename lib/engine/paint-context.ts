export type PaintFrame = {
  time: number
  reduced: boolean
  /** Skip Canvas grain and glow so a post pass can apply them once. */
  deferEffects?: boolean
  /** Draw over an existing bitmap instead of clearing it. */
  compositing?: boolean
  blend?: number
}

type MotionClock = {
  speed: number
  paused: boolean
  colorCycle: boolean
}

let frame: PaintFrame | undefined
let motion: MotionClock | undefined

export function setPaintContext(
  next: { frame?: PaintFrame; motion?: MotionClock } | undefined,
) {
  frame = next?.frame
  motion = next?.motion
}

export function getPaintFrame(): PaintFrame | undefined {
  return frame
}

/** Palette index offset while a color-cycle frame is on the clock. */
export function colorShift(): number {
  if (!frame || frame.reduced || !motion?.colorCycle || motion.paused) return 0
  return Math.floor(frame.time * (0.4 + motion.speed * 2))
}
