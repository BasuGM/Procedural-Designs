import { z } from "zod"
import { getPalette } from "@/lib/palettes"

export const families = [
  "truchet",
  "bauhaus",
  "kaleidoscope",
  "voronoi",
  "honeycomb",
  "islamic",
  "labyrinth",
  "orbital",
  "pixel",
  "artdeco",
  "penrose",
  "circuitry",
  "optical",
  "patchwork",
] as const
export type Family = (typeof families)[number]

export const solvers = ["direct", "wfc"] as const
export type Solver = (typeof solvers)[number]

export const symmetryModes = [
  "none",
  "horizontal",
  "vertical",
  "radial",
  "bilateral",
  "quadrant",
  "rotational",
  "kaleidoscopic",
] as const
export type SymmetryMode = (typeof symmetryModes)[number]

export const geometrySchema = z.object({
  density: z.number().min(0).max(1),
  complexity: z.number().min(0).max(1),
  chaos: z.number().min(0).max(1),
  curvature: z.number().min(0).max(1),
  thickness: z.number().min(0).max(1),
  spacing: z.number().min(0).max(1),
  rotation: z.number().min(0).max(360),
  scaleVariation: z.number().min(0).max(1),
  distortion: z.number().min(0).max(1),
  flow: z.number().min(0).max(1),
  layering: z.number().min(0).max(1),
})

export const symmetrySchema = z.object({
  mode: z.enum(symmetryModes),
  count: z.number().int().min(2).max(16),
  angle: z.number().min(0).max(360),
})

export const appearanceSchema = z.object({
  palette: z.string(),
  background: z.string(),
  contrast: z.number().min(0).max(1),
  opacity: z.number().min(0).max(1),
  saturation: z.number().min(0).max(2),
  grain: z.number().min(0).max(1),
  glow: z.number().min(0).max(1),
  warp: z.number().min(0).max(1),
  invert: z.boolean(),
  transparent: z.boolean(),
  colors: z.array(z.string()).max(8),
})

export const motionSchema = z.object({
  speed: z.number().min(0).max(1),
  paused: z.boolean(),
  rotate: z.boolean(),
  breathe: z.boolean(),
  colorCycle: z.boolean(),
  wave: z.boolean(),
  pulse: z.boolean(),
  evolve: z.boolean(),
})

export const fusionSchema = z.object({
  family: z.enum(families),
  blend: z.number().min(0).max(1),
})

export const artworkConfigSchema = z.object({
  family: z.enum(families),
  seed: z.string().min(1).max(80),
  geometry: geometrySchema,
  symmetry: symmetrySchema,
  appearance: appearanceSchema,
  motion: motionSchema,
  preset: z.string().nullable(),
  locks: z.record(z.string(), z.boolean()),
  solver: z.enum(solvers),
  fusion: fusionSchema.nullable(),
})

export type GeometryParams = z.infer<typeof geometrySchema>
export type SymmetryParams = z.infer<typeof symmetrySchema>
export type AppearanceParams = z.infer<typeof appearanceSchema>
export type MotionParams = z.infer<typeof motionSchema>
export type FusionParams = z.infer<typeof fusionSchema>
export type ArtworkConfig = z.infer<typeof artworkConfigSchema>

export function isFamily(value: unknown): value is Family {
  return families.includes(value as Family)
}

export function isSymmetryMode(value: unknown): value is SymmetryMode {
  return symmetryModes.includes(value as SymmetryMode)
}

export function isSolver(value: unknown): value is Solver {
  return solvers.includes(value as Solver)
}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object") return {}
  return value as Record<string, unknown>
}

const HEX = /^#(?:[0-9a-fA-F]{6})$/

export function defaultMotion(): MotionParams {
  return {
    speed: 0.45,
    paused: true,
    rotate: false,
    breathe: false,
    colorCycle: false,
    wave: false,
    pulse: false,
    evolve: false,
  }
}

export function defaultConfig(family: Family = "truchet"): ArtworkConfig {
  const symmetry: SymmetryParams =
    family === "kaleidoscope"
      ? { mode: "radial", count: 8, angle: 0 }
      : { mode: "none", count: 6, angle: 0 }
  const palette =
    family === "bauhaus" ? "bauhaus" : family === "kaleidoscope" ? "midnight" : "editorial"

  return {
    family,
    seed: "entropy",
    geometry: {
      density: 0.5,
      complexity: 0.45,
      chaos: 0.28,
      curvature: 0.92,
      thickness: 0.34,
      spacing: 0.18,
      rotation: 0,
      scaleVariation: 0.4,
      distortion: 0.16,
      flow: 0.35,
      layering: 0.4,
    },
    symmetry,
    appearance: {
      palette,
      background: "palette",
      contrast: 0.78,
      opacity: 1,
      saturation: 1,
      grain: 0,
      glow: 0,
      warp: 0,
      invert: false,
      transparent: false,
      colors: [],
    },
    motion: defaultMotion(),
    preset: null,
    locks: {},
    solver: "direct",
    fusion: null,
  }
}

function readGeometry(value: unknown, fallback: GeometryParams): GeometryParams {
  const raw = asRecord(value)
  return {
    density: clamp(raw.density, fallback.density, 0, 1),
    complexity: clamp(raw.complexity, fallback.complexity, 0, 1),
    chaos: clamp(raw.chaos, fallback.chaos, 0, 1),
    curvature: clamp(raw.curvature, fallback.curvature, 0, 1),
    thickness: clamp(raw.thickness, fallback.thickness, 0, 1),
    spacing: clamp(raw.spacing, fallback.spacing, 0, 1),
    rotation: clamp(raw.rotation, fallback.rotation, 0, 360),
    scaleVariation: clamp(raw.scaleVariation, fallback.scaleVariation, 0, 1),
    distortion: clamp(raw.distortion, fallback.distortion, 0, 1),
    flow: clamp(raw.flow, fallback.flow, 0, 1),
    layering: clamp(raw.layering, fallback.layering, 0, 1),
  }
}

function readSymmetry(value: unknown, fallback: SymmetryParams): SymmetryParams {
  const raw = asRecord(value)
  return {
    mode: isSymmetryMode(raw.mode) ? raw.mode : fallback.mode,
    count: Math.round(clamp(raw.count, fallback.count, 2, 16)),
    angle: clamp(raw.angle, fallback.angle, 0, 360),
  }
}

function readColors(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is string => typeof entry === "string" && HEX.test(entry)).slice(0, 8)
}

function readAppearance(value: unknown, fallback: AppearanceParams): AppearanceParams {
  const raw = asRecord(value)
  const palette =
    typeof raw.palette === "string" && getPalette(raw.palette).id === raw.palette
      ? raw.palette
      : fallback.palette
  const background =
    typeof raw.background === "string" && raw.background.length > 0 && raw.background.length <= 32
      ? raw.background
      : fallback.background
  return {
    palette,
    background,
    contrast: clamp(raw.contrast, fallback.contrast, 0, 1),
    opacity: clamp(raw.opacity, fallback.opacity, 0, 1),
    saturation: clamp(raw.saturation, fallback.saturation, 0, 2),
    grain: clamp(raw.grain, fallback.grain, 0, 1),
    glow: clamp(raw.glow, fallback.glow, 0, 1),
    warp: clamp(raw.warp, fallback.warp, 0, 1),
    invert: typeof raw.invert === "boolean" ? raw.invert : fallback.invert,
    transparent: typeof raw.transparent === "boolean" ? raw.transparent : fallback.transparent,
    colors: readColors(raw.colors),
  }
}

function readMotion(value: unknown, fallback: MotionParams): MotionParams {
  const raw = asRecord(value)
  const flag = (key: keyof MotionParams, fallbackFlag: boolean) =>
    typeof raw[key] === "boolean" ? Boolean(raw[key]) : fallbackFlag
  return {
    speed: clamp(raw.speed, fallback.speed, 0, 1),
    paused: flag("paused", fallback.paused),
    rotate: flag("rotate", fallback.rotate),
    breathe: flag("breathe", fallback.breathe),
    colorCycle: flag("colorCycle", fallback.colorCycle),
    wave: flag("wave", fallback.wave),
    pulse: flag("pulse", fallback.pulse),
    evolve: flag("evolve", fallback.evolve),
  }
}

function readFusion(value: unknown): FusionParams | null {
  if (!value || typeof value !== "object") return null
  const raw = asRecord(value)
  if (!isFamily(raw.family)) return null
  return {
    family: raw.family,
    blend: clamp(raw.blend, 0.5, 0, 1),
  }
}

function readLocks(value: unknown): Record<string, boolean> {
  const raw = asRecord(value)
  const locks: Record<string, boolean> = {}
  for (const [key, entry] of Object.entries(raw)) {
    if (typeof entry === "boolean") locks[key] = entry
  }
  return locks
}

export function parseArtworkConfig(input: unknown): ArtworkConfig {
  const raw = asRecord(input)
  const family = isFamily(raw.family) ? raw.family : "truchet"
  const base = defaultConfig(family)
  const seed =
    typeof raw.seed === "string" && raw.seed.trim().length > 0
      ? raw.seed.trim().slice(0, 80)
      : base.seed
  const candidate: ArtworkConfig = {
    family,
    seed,
    geometry: readGeometry(raw.geometry, base.geometry),
    symmetry: readSymmetry(raw.symmetry, base.symmetry),
    appearance: readAppearance(raw.appearance, base.appearance),
    motion: readMotion(raw.motion, base.motion),
    preset: typeof raw.preset === "string" && raw.preset.length > 0 ? raw.preset : null,
    locks: readLocks(raw.locks),
    solver: isSolver(raw.solver) ? raw.solver : "direct",
    fusion: readFusion(raw.fusion),
  }
  const parsed = artworkConfigSchema.safeParse(candidate)
  return parsed.success ? parsed.data : base
}
