"use client"

import { useEffect, useRef, useState } from "react"
import type { ArtworkConfig } from "@/lib/config/schema"
import { generateArtwork, paintArtwork } from "@/lib/engine/pipeline"

export function ArtworkPreview({
  config,
  eager = false,
  animate = false,
  testId,
  className,
}: {
  config: ArtworkConfig
  eager?: boolean
  animate?: boolean
  testId?: string
  className?: string
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(eager)

  useEffect(() => {
    if (eager) return
    const frame = frameRef.current
    if (!frame) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true)
      },
      { rootMargin: "240px" },
    )
    observer.observe(frame)
    return () => observer.disconnect()
  }, [eager])

  useEffect(() => {
    if (!visible) return
    const frame = frameRef.current
    const canvas = canvasRef.current
    if (!frame || !canvas) return

    let raf = 0
    const started = performance.now()
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const geometry = generateArtwork(config)
    const moving = {
      ...config,
      motion: { ...config.motion, paused: false, rotate: true, breathe: true, evolve: false },
    }

    const draw = (time: number) => {
      const rect = frame.getBoundingClientRect()
      const width = Math.max(1, Math.floor(rect.width))
      const height = Math.max(1, Math.floor(rect.height))
      if (width < 2 || height < 2) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.floor(width * dpr)
      const pixelHeight = Math.floor(height * dpr)
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      const context = canvas.getContext("2d")
      if (!context) return
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const playing = animate && !media.matches
      paintArtwork(context, geometry, playing ? moving : config, width, height, {
        time: playing ? time : 0,
        reduced: media.matches,
      })
    }

    const tick = (now: number) => {
      draw((now - started) / 1000)
      if (animate && !media.matches) raf = requestAnimationFrame(tick)
    }

    draw(0)
    if (animate && !media.matches) raf = requestAnimationFrame(tick)
    const observer = new ResizeObserver(() => {
      draw(animate && !media.matches ? (performance.now() - started) / 1000 : 0)
    })
    observer.observe(frame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [animate, config, visible])

  return (
    <div ref={frameRef} className={className}>
      <div className="relative h-full w-full">
        <canvas
          ref={canvasRef}
          data-testid={testId}
          className="absolute inset-0 h-full w-full"
          aria-hidden
        />
      </div>
    </div>
  )
}
