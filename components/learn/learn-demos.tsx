"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { defaultConfig, type ArtworkConfig } from "@/lib/config/schema"
import { getEngine } from "@/lib/engine/registry"
import { domainWarp, simplex2 } from "@/lib/engine/noise"
import { paintArtwork } from "@/lib/engine/pipeline"
import {
  createCollapse,
  labyrinthMesh,
  labyrinthTiles,
  type CollapseRun,
} from "@/lib/engine/wfc"
import type { Geometry } from "@/lib/engine/types"

function useCanvasPaint(draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void, deps: unknown[]) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    if (!frame || !canvas) return
    const paint = () => {
      const rect = frame.getBoundingClientRect()
      const width = Math.max(1, Math.floor(rect.width))
      const height = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      const context = canvas.getContext("2d")
      if (!context) return
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(context, width, height)
    }
    paint()
    const observer = new ResizeObserver(paint)
    observer.observe(frame)
    return () => observer.disconnect()
    // The draw callback closes over the demo's current controls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { frameRef, canvasRef }
}

function Demo({
  title,
  body,
  children,
}: {
  title: string
  body: string
  children: ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-muted-foreground">{body}</p>
      </div>
      {children}
    </section>
  )
}

function paintConfig(ctx: CanvasRenderingContext2D, config: ArtworkConfig, geometry: Geometry, width: number, height: number) {
  paintArtwork(ctx, geometry, config, width, height, { time: 0, reduced: true })
}

function SeedDemo() {
  const [index, setIndex] = useState(2)
  const seed = ["amber-1042", "quartz-2201", "linen-8841", "orbit-4410"][index] ?? "linen-8841"
  const config = { ...defaultConfig("truchet"), seed }
  const geometry = getEngine("truchet").generate(config)
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    paintConfig(ctx, config, geometry, width, height)
  }, [seed])

  return (
    <Demo title="Seeds" body="The same pattern family, a different seed. Nothing else moves.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <input
        aria-label="Seed"
        type="range"
        min={0}
        max={3}
        step={1}
        value={index}
        onChange={(event) => setIndex(Number(event.target.value))}
        className="w-full accent-foreground"
      />
    </Demo>
  )
}

function TruchetDemo() {
  const [curvature, setCurvature] = useState(0.85)
  const config = {
    ...defaultConfig("truchet"),
    geometry: { ...defaultConfig("truchet").geometry, curvature, density: 0, chaos: 0 },
  }
  const geometry = { kind: "truchet" as const, cols: 1, rows: 1, tiles: [0] }
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    getEngine("truchet").paint(ctx, geometry, config, width, height)
  }, [curvature])

  return (
    <Demo title="Truchet" body="One tile. Curvature bends the two arcs that meet the edges.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <input
        aria-label="Curvature"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={curvature}
        onChange={(event) => setCurvature(Number(event.target.value))}
        className="w-full accent-foreground"
      />
    </Demo>
  )
}

function VoronoiDemo() {
  const [density, setDensity] = useState(0.35)
  const config = {
    ...defaultConfig("voronoi"),
    geometry: { ...defaultConfig().geometry, density },
  }
  const geometry = getEngine("voronoi").generate(config)
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    paintConfig(ctx, config, geometry, width, height)
  }, [density])

  return (
    <Demo title="Voronoi" body="Each site owns the region closer to it than to any other site.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <input
        aria-label="Sites"
        type="range"
        min={0.05}
        max={1}
        step={0.01}
        value={density}
        onChange={(event) => setDensity(Number(event.target.value))}
        className="w-full accent-foreground"
      />
    </Demo>
  )
}

function SymmetryDemo() {
  const [count, setCount] = useState(6)
  const config = {
    ...defaultConfig("bauhaus"),
    symmetry: { mode: "rotational" as const, count, angle: 0 },
  }
  const geometry = getEngine("bauhaus").generate(config)
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    paintConfig(ctx, config, geometry, width, height)
  }, [count])

  return (
    <Demo title="Symmetry" body="Rotational copies of one Bauhaus composition.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <input
        aria-label="Copies"
        type="range"
        min={2}
        max={12}
        step={1}
        value={count}
        onChange={(event) => setCount(Number(event.target.value))}
        className="w-full accent-foreground"
      />
    </Demo>
  )
}

function NoiseDemo() {
  const [amount, setAmount] = useState(0.35)
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    ctx.fillStyle = "#111111"
    ctx.fillRect(0, 0, width, height)
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        const warped = domainWarp("learn", x / 28, y / 28, amount * 1.6)
        const noise = simplex2("learn-field", warped.x, warped.y)
        const shade = Math.round((0.5 + noise * 0.5) * 255)
        ctx.fillStyle = `rgb(${shade} ${shade} ${shade})`
        ctx.fillRect(x, y, 3, 3)
      }
    }
  }, [amount])

  return (
    <Demo title="Noise" body="Simplex noise, then a domain warp that slides the field.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <input
        aria-label="Warp"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={amount}
        onChange={(event) => setAmount(Number(event.target.value))}
        className="w-full accent-foreground"
      />
    </Demo>
  )
}

function CollapseDemo() {
  const tiles = labyrinthTiles(0.4)
  const [run, setRun] = useState<CollapseRun>(() => createCollapse("learn-wfc", 8, 8, tiles))
  const [tick, setTick] = useState(0)
  const config = defaultConfig("labyrinth")
  const cells = run.cells.map((cell) => cell ?? -1)
  const geometry = labyrinthMesh(tiles, cells, 8, 8)
  const { frameRef, canvasRef } = useCanvasPaint((ctx, width, height) => {
    paintConfig(ctx, config, geometry, width, height)
  }, [tick])

  return (
    <Demo title="Collapse" body="Wave Function Collapse fills one corridor cell at a time.">
      <div ref={frameRef} className="aspect-square overflow-hidden rounded-lg border border-border">
        <canvas ref={canvasRef} data-testid="learn-canvas" className="h-full w-full" />
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            run.step()
            setTick((value) => value + 1)
          }}
        >
          {run.done ? "Filled" : run.failed ? "Contradiction" : "Step"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setRun(createCollapse(`learn-wfc-${Date.now()}`, 8, 8, tiles))
            setTick((value) => value + 1)
          }}
        >
          Reset
        </Button>
      </div>
    </Demo>
  )
}

export function LearnDemos() {
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-5 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Learn</h1>
        <p className="max-w-xl text-sm text-muted-foreground">
          Short demos of the same engines the studio uses.
        </p>
      </header>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        <SeedDemo />
        <TruchetDemo />
        <VoronoiDemo />
        <SymmetryDemo />
        <NoiseDemo />
        <CollapseDemo />
      </div>
    </div>
  )
}
