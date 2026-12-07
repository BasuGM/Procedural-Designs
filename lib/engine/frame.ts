import type { ArtworkConfig } from "@/lib/config/schema"
import { getPaintFrame } from "@/lib/engine/paint-context"
import { inkColor, invertHex, resolveBackground } from "@/lib/palettes"
import type { Frame } from "@/lib/engine/types"

export function fitSquare(width: number, height: number, spacing: number): Frame {
  const margin = 12 + spacing * Math.min(width, height) * 0.14
  const size = Math.max(8, Math.min(width, height) - margin * 2)
  return {
    size,
    ox: (width - size) / 2,
    oy: (height - size) / 2,
  }
}

/** Fills the canvas, then rotates the drawing space around its center. */
export function beginPaint(
  ctx: CanvasRenderingContext2D,
  config: ArtworkConfig,
  width: number,
  height: number,
): Frame {
  const appearance = config.appearance
  const clock = getPaintFrame()
  const compositing = Boolean(clock && clock.compositing)
  if (!compositing) {
    ctx.clearRect(0, 0, width, height)
    if (!appearance.transparent) {
      const paper = resolveBackground(appearance.palette, appearance.background)
      ctx.fillStyle = appearance.invert ? invertHex(paper) : paper
      ctx.fillRect(0, 0, width, height)
    }
  }
  ctx.save()
  const blend = compositing && clock ? (clock.blend ?? 1) : 1
  ctx.globalAlpha = appearance.opacity * blend
  if (appearance.glow > 0.01 && !clock?.deferEffects) {
    ctx.shadowBlur = appearance.glow * 22
    ctx.shadowColor = inkColor(appearance, 0)
  }

  const motion = config.motion
  const moving = Boolean(clock && !clock.reduced && !motion.paused)
  const time = moving && clock ? clock.time : 0
  const speed = 0.2 + motion.speed * 1.5
  let rotation = config.geometry.rotation
  let scale = 1
  let shiftX = 0
  let shiftY = 0
  if (moving && motion.rotate) rotation += time * speed * 24
  if (moving && motion.breathe) scale += Math.sin(time * speed * 2) * 0.04
  if (moving && motion.wave) {
    shiftX = Math.sin(time * speed) * width * 0.018
    shiftY = Math.cos(time * speed * 0.8) * height * 0.018
  }
  if (moving && motion.pulse) {
    ctx.globalAlpha *= 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(time * speed * 3))
  }

  ctx.translate(width / 2 + shiftX, height / 2 + shiftY)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.scale(scale, scale)
  ctx.translate(-width / 2, -height / 2)
  return fitSquare(width, height, config.geometry.spacing)
}
