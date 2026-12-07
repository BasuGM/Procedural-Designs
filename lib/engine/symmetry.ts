import type { SymmetryParams } from "@/lib/config/schema"

export function stampRotations(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  angleDeg: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const copies = Math.max(1, Math.round(count))
  const step = (Math.PI * 2) / copies
  const offset = (angleDeg * Math.PI) / 180
  for (let index = 0; index < copies; index++) {
    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.rotate(offset + index * step)
    ctx.translate(-width / 2, -height / 2)
    draw(ctx)
    ctx.restore()
  }
}

export function withSymmetry(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  symmetry: SymmetryParams,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  if (symmetry.mode === "none") {
    draw(ctx)
    return
  }

  if (symmetry.mode === "horizontal" || symmetry.mode === "vertical") {
    mirrorAxis(ctx, width, height, symmetry.mode, draw)
    return
  }

  if (symmetry.mode === "bilateral") {
    mirrorAxis(ctx, width, height, "vertical", draw)
    return
  }

  if (symmetry.mode === "quadrant") {
    const quadrants: [number, number, number, number][] = [
      [0, 0, 1, 1],
      [width, 0, -1, 1],
      [0, height, 1, -1],
      [width, height, -1, -1],
    ]
    for (const [tx, ty, sx, sy] of quadrants) {
      ctx.save()
      ctx.translate(tx, ty)
      ctx.scale(sx, sy)
      ctx.beginPath()
      ctx.rect(0, 0, width / 2, height / 2)
      ctx.clip()
      draw(ctx)
      ctx.restore()
    }
    return
  }

  if (symmetry.mode === "rotational") {
    stampRotations(ctx, width, height, symmetry.count, symmetry.angle, draw)
    return
  }

  const copies = Math.max(2, Math.round(symmetry.count))
  const wedge = (Math.PI * 2) / copies
  const reflect = symmetry.mode === "kaleidoscopic"
  stampRotations(ctx, width, height, copies, symmetry.angle, () => {
    const stamp = () => {
      ctx.save()
      ctx.translate(width / 2, height / 2)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, Math.hypot(width, height), -wedge / 2, wedge / 2)
      ctx.closePath()
      ctx.clip()
      ctx.translate(-width / 2, -height / 2)
      draw(ctx)
      ctx.restore()
    }
    stamp()
    if (!reflect) return
    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.scale(1, -1)
    ctx.translate(-width / 2, -height / 2)
    stamp()
    ctx.restore()
  })
}

function mirrorAxis(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  axis: "horizontal" | "vertical",
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const vertical = axis === "vertical"
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, vertical ? width / 2 : width, vertical ? height : height / 2)
  ctx.clip()
  draw(ctx)
  ctx.restore()

  ctx.save()
  ctx.translate(vertical ? width : 0, vertical ? 0 : height)
  ctx.scale(vertical ? -1 : 1, vertical ? 1 : -1)
  ctx.beginPath()
  ctx.rect(0, 0, vertical ? width / 2 : width, vertical ? height : height / 2)
  ctx.clip()
  draw(ctx)
  ctx.restore()
}
