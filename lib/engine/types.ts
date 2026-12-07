import type { ArtworkConfig, Family, SymmetryParams } from "@/lib/config/schema"

export type TruchetGeometry = {
  kind: "truchet"
  cols: number
  rows: number
  tiles: number[]
}

export type BauhausShape = {
  shape: "circle" | "rect" | "triangle"
  x: number
  y: number
  w: number
  h: number
  rotation: number
  colorIndex: number
  filled: boolean
}

export type BauhausGeometry = {
  kind: "bauhaus"
  shapes: BauhausShape[]
}

export type KaleidoscopeMark = {
  shape: "circle" | "ring" | "bar"
  radius: number
  angle: number
  size: number
  colorIndex: number
  rotation: number
}

export type KaleidoscopeGeometry = {
  kind: "kaleidoscope"
  marks: KaleidoscopeMark[]
  count: number
}

export type MeshPoint = { x: number; y: number }

export type MeshPolygon = {
  points: MeshPoint[]
  colorIndex: number
  filled: boolean
}

export type MeshLine = {
  points: MeshPoint[]
  colorIndex: number
  closed?: boolean
}

export type MeshGeometry = {
  kind: "mesh"
  family: Family
  polygons: MeshPolygon[]
  lines: MeshLine[]
}

export type Geometry = TruchetGeometry | BauhausGeometry | KaleidoscopeGeometry | MeshGeometry

export type ControlId =
  | "density"
  | "complexity"
  | "chaos"
  | "curvature"
  | "thickness"
  | "spacing"
  | "rotation"
  | "scaleVariation"
  | "distortion"
  | "flow"
  | "layering"
  | "symmetryMode"
  | "symmetryCount"
  | "symmetryAngle"

export interface PatternEngine {
  id: Family
  label: string
  description: string
  controls: readonly ControlId[]
  /** Families that miss a frame move generate onto a worker. */
  heavy?: boolean
  generate: (config: ArtworkConfig) => Geometry
  paint: (
    ctx: CanvasRenderingContext2D,
    geometry: Geometry,
    config: ArtworkConfig,
    width: number,
    height: number,
  ) => void
  toSvg?: (geometry: Geometry, config: ArtworkConfig, width: number, height: number) => string
}

export type Frame = {
  size: number
  ox: number
  oy: number
}

export type SymmetryDraw = (ctx: CanvasRenderingContext2D) => void

export type { SymmetryParams }
