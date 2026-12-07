"use client"

import { useEffect, useRef } from "react"
import { paintArtwork } from "@/lib/engine/pipeline"
import { paintPost, supportsPost } from "@/lib/engine/post"
import { useStudio } from "@/lib/store/studio"
import { StudioToolbar } from "@/components/studio/toolbar"
import { cn } from "@/lib/utils"

function motionActive(motion: {
  paused: boolean
  rotate: boolean
  breathe: boolean
  colorCycle: boolean
  wave: boolean
  pulse: boolean
  evolve: boolean
}) {
  return (
    !motion.paused &&
    (motion.rotate || motion.breathe || motion.colorCycle || motion.wave || motion.pulse || motion.evolve)
  )
}

export function CanvasStage() {
  const frameRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const postRef = useRef<HTMLCanvasElement>(null)
  const transparent = useStudio((state) => state.config.appearance.transparent)
  const playMode = useStudio((state) => state.playMode)

  useEffect(() => {
    const art = artRef.current
    const canvas = canvasRef.current
    const post = postRef.current
    if (!art || !canvas || !post) return

    let raf = 0
    let running = true
    const started = performance.now()
    let lastEvolve = 0
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const source = document.createElement("canvas")
    const posting = supportsPost()
    const gravity = { x: 0.5, y: 0.5, live: false }
    const stroke: { x: number; y: number }[] = []
    let dragging = false
    let originX = 0
    let originY = 0

    const draw = (time: number, reduced: boolean) => {
      const rect = art.getBoundingClientRect()
      const width = Math.max(1, Math.floor(rect.width))
      const height = Math.max(1, Math.floor(rect.height))
      if (width < 2 || height < 2) return
      const state = useStudio.getState()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.floor(width * dpr)
      const pixelHeight = Math.floor(height * dpr)
      const showGravity = gravity.live && !reduced && state.playMode === "gravity"
      const appearance = state.config.appearance
      const postActive = posting && (showGravity || appearance.grain > 0.01 || appearance.glow > 0.01 || appearance.warp > 0.01)
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      const view = canvas.getContext("2d")
      if (!view) return
      view.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintArtwork(view, state.geometry, state.config, width, height, { time, reduced }, state.overlay)
      post.hidden = !postActive
      if (!postActive) return
      source.width = pixelWidth
      source.height = pixelHeight
      const context = source.getContext("2d")
      if (!context) return
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintArtwork(
        context,
        state.geometry,
        state.config,
        width,
        height,
        { time, reduced, deferEffects: true },
        state.overlay,
      )
      const posted = paintPost(post, source, state.config, showGravity ? { x: gravity.x, y: gravity.y } : null)
      post.hidden = !posted
    }

    const tick = (now: number) => {
      if (!running) return
      const reduced = media.matches
      const state = useStudio.getState()
      const elapsed = (now - started) / 1000
      draw(elapsed, reduced)
      const animating = !reduced && motionActive(state.config.motion)
      if (animating && state.config.motion.evolve && now - lastEvolve > 450) {
        lastEvolve = now
        useStudio.getState().evolveTick()
      }
      raf = animating ? requestAnimationFrame(tick) : 0
    }

    const paintStill = () => {
      cancelAnimationFrame(raf)
      raf = 0
      draw(0, media.matches)
    }

    const localPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        nx: rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5,
        ny: rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5,
      }
    }

    const onDown = (event: PointerEvent) => {
      const mode = useStudio.getState().playMode
      if (mode === "none") return
      dragging = true
      const point = localPoint(event)
      originX = point.x
      originY = point.y
      stroke.splice(0, stroke.length, { x: point.x, y: point.y })
      canvas.setPointerCapture(event.pointerId)
    }

    const onMove = (event: PointerEvent) => {
      const mode = useStudio.getState().playMode
      if (mode !== "gravity" && !(mode === "brush" && dragging)) return
      const point = localPoint(event)
      if (mode === "gravity") {
        gravity.x = point.nx
        gravity.y = point.ny
        gravity.live = true
        const motion = useStudio.getState().config.motion
        if (media.matches || !motionActive(motion)) {
          draw(0, media.matches)
        }
        return
      }
      stroke.push({ x: point.x, y: point.y })
    }

    const onUp = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      const mode = useStudio.getState().playMode
      const point = localPoint(event)
      if (mode === "gravity") {
        gravity.live = false
        const dx = point.x - originX
        const dy = point.y - originY
        paintStill()
        if (Math.hypot(dx, dy) > 24) useStudio.getState().nudgeFromDrag(dx, dy)
        return
      }
      if (mode === "brush") {
        stroke.push({ x: point.x, y: point.y })
        useStudio.getState().applyBrush(stroke)
      }
    }

    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)

    const unsubscribe = useStudio.subscribe(() => {
      const motion = useStudio.getState().config.motion
      if (media.matches || !motionActive(motion)) paintStill()
      else if (raf === 0) raf = requestAnimationFrame(tick)
    })

    paintStill()
    const observer = new ResizeObserver(() => {
      const motion = useStudio.getState().config.motion
      draw(media.matches || motion.paused ? 0 : (performance.now() - started) / 1000, media.matches)
    })
    observer.observe(art)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      unsubscribe()
      observer.disconnect()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
    }
  }, [])

  return (
    <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4 lg:p-5">
      <div
        ref={frameRef}
        data-studio-frame
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-lg"
      >
        <div ref={artRef} className={cn("relative min-h-0 flex-1", transparent && "checker")}>
          <canvas
            ref={canvasRef}
            data-testid="studio-canvas"
            className={cn(
              "absolute inset-0 h-full w-full",
              playMode === "brush" && "cursor-crosshair",
              playMode === "gravity" && "cursor-grab",
            )}
            aria-label="Generated artwork"
          />
          <canvas ref={postRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
        </div>
        <StudioToolbar />
      </div>
    </div>
  )
}
