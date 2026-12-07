import {
  defaultConfig,
  families,
  parseArtworkConfig,
  symmetryModes,
  type ArtworkConfig,
  type Family,
} from "@/lib/config/schema"
import { palettes } from "@/lib/palettes"
import { createRng, randomSeed, type Rng } from "@/lib/seed/rng"

const geometryKeys = [
  "density",
  "complexity",
  "chaos",
  "curvature",
  "thickness",
  "spacing",
  "rotation",
  "scaleVariation",
  "distortion",
  "flow",
  "layering",
] as const

function isLocked(locks: Record<string, boolean>, key: string): boolean {
  if (locks[key]) return true
  const top = key.split(".")[0]
  return Boolean(top && top !== key && locks[top])
}

export function surpriseConfig(config: ArtworkConfig, rng: Rng): ArtworkConfig {
  const locks = config.locks
  const family: Family = isLocked(locks, "family")
    ? config.family
    : (families[Math.floor(rng() * families.length)] ?? "truchet")
  const base = defaultConfig(family)

  const seed = isLocked(locks, "seed") ? config.seed : randomSeed(rng)

  const geometry = isLocked(locks, "geometry")
    ? { ...config.geometry }
    : {
        ...base.geometry,
        density: 0.34 + rng() * 0.32,
        complexity: 0.22 + rng() * 0.5,
        chaos: rng() * 0.62,
        curvature: 0.45 + rng() * 0.55,
        thickness: 0.18 + rng() * 0.42,
        spacing: rng() * 0.42,
        rotation: Math.round(rng() * 12) * 15,
        scaleVariation: 0.15 + rng() * 0.6,
        distortion: rng() * 0.55,
        flow: 0.15 + rng() * 0.6,
        layering: 0.2 + rng() * 0.55,
      }
  if (!isLocked(locks, "geometry")) {
    for (const key of geometryKeys) {
      if (isLocked(locks, `geometry.${key}`)) geometry[key] = config.geometry[key]
    }
  }

  const symmetry = isLocked(locks, "symmetry")
    ? { ...config.symmetry }
    : {
        mode:
          family === "kaleidoscope"
            ? "radial"
            : rng() > 0.62
              ? "none"
              : (symmetryModes[1 + Math.floor(rng() * (symmetryModes.length - 1))] ?? "none"),
        count: family === "kaleidoscope" ? 5 + Math.floor(rng() * 7) : 4 + Math.floor(rng() * 5),
        angle: Math.round(rng() * 24) * 15,
      }
  if (!isLocked(locks, "symmetry")) {
    if (isLocked(locks, "symmetry.mode")) symmetry.mode = config.symmetry.mode
    if (isLocked(locks, "symmetry.count")) symmetry.count = config.symmetry.count
    if (isLocked(locks, "symmetry.angle")) symmetry.angle = config.symmetry.angle
  }

  const palette = palettes[Math.floor(rng() * palettes.length)]?.id ?? base.appearance.palette
  const appearance = isLocked(locks, "appearance")
    ? { ...config.appearance }
    : {
        palette,
        background: "palette",
        contrast: 0.58 + rng() * 0.38,
        opacity: 0.88 + rng() * 0.12,
        saturation: 0.75 + rng() * 0.7,
        grain: rng() * 0.2,
        glow: rng() * 0.25,
        warp: config.appearance.warp,
        invert: false,
        transparent: false,
        colors: [],
      }
  if (!isLocked(locks, "appearance")) {
    if (isLocked(locks, "appearance.palette")) appearance.palette = config.appearance.palette
    if (isLocked(locks, "appearance.background")) appearance.background = config.appearance.background
    if (isLocked(locks, "appearance.contrast")) appearance.contrast = config.appearance.contrast
    if (isLocked(locks, "appearance.opacity")) appearance.opacity = config.appearance.opacity
    if (isLocked(locks, "appearance.saturation")) appearance.saturation = config.appearance.saturation
    if (isLocked(locks, "appearance.grain")) appearance.grain = config.appearance.grain
    if (isLocked(locks, "appearance.glow")) appearance.glow = config.appearance.glow
    if (isLocked(locks, "appearance.warp")) appearance.warp = config.appearance.warp
    if (isLocked(locks, "appearance.invert")) appearance.invert = config.appearance.invert
    if (isLocked(locks, "appearance.transparent")) appearance.transparent = config.appearance.transparent
    if (isLocked(locks, "appearance.colors")) appearance.colors = config.appearance.colors
  }

  return parseArtworkConfig({
    family,
    seed,
    geometry,
    symmetry,
    appearance,
    motion: config.motion,
    preset: null,
    locks,
    solver: config.solver,
    fusion: config.fusion,
  })
}

export function freshSurprise(config: ArtworkConfig = defaultConfig()): ArtworkConfig {
  const entropy = `${Date.now()}-${performance.now()}`
  return surpriseConfig(config, createRng(entropy))
}
