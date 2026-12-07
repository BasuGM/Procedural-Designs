import {
  parseArtworkConfig,
  symmetryModes,
  type ArtworkConfig,
  type SymmetryMode,
} from "@/lib/config/schema"
import { palettes } from "@/lib/palettes"
import { createRng, hashSeed, randomSeed } from "@/lib/seed/rng"

export const mutationOperators = [
  "density",
  "chaos",
  "complexity",
  "flow",
  "rotation",
  "symmetry",
  "palette",
  "seed",
  "layering",
] as const

export type MutationOperator = (typeof mutationOperators)[number]

export const mutationLabels: Record<MutationOperator, string> = {
  density: "Density",
  chaos: "Chaos",
  complexity: "Complexity",
  flow: "Flow",
  rotation: "Rotation",
  symmetry: "Symmetry",
  palette: "Palette",
  seed: "Seed",
  layering: "Layering",
}

function isLocked(locks: Record<string, boolean>, key: string): boolean {
  if (locks[key]) return true
  const top = key.split(".")[0]
  return Boolean(top && top !== key && locks[top])
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function nudge(value: number, rng: () => number): number {
  const delta = (rng() - 0.5) * 0.34
  const direction = delta < 0 ? -1 : 1
  return clamp01(value + direction * (0.08 + Math.abs(delta)))
}

export function mutate(config: ArtworkConfig, operator: MutationOperator, step: number): ArtworkConfig {
  const rng = createRng(`mutate:${config.seed}:${operator}:${step}`)
  const locks = config.locks

  if (operator === "density" || operator === "chaos" || operator === "complexity" || operator === "flow" || operator === "layering") {
    if (isLocked(locks, `geometry.${operator}`) || isLocked(locks, "geometry")) return config
    return parseArtworkConfig({
      ...config,
      preset: null,
      geometry: { ...config.geometry, [operator]: nudge(config.geometry[operator], rng) },
    })
  }

  if (operator === "rotation") {
    if (isLocked(locks, "geometry.rotation") || isLocked(locks, "geometry")) return config
    const turn = Math.round((rng() - 0.35) * 48)
    const rotation = (config.geometry.rotation + (turn === 0 ? 12 : turn) + 360) % 360
    return parseArtworkConfig({
      ...config,
      preset: null,
      geometry: { ...config.geometry, rotation },
    })
  }

  if (operator === "symmetry") {
    const modeLocked = isLocked(locks, "symmetry.mode") || isLocked(locks, "symmetry")
    const countLocked = isLocked(locks, "symmetry.count") || isLocked(locks, "symmetry")
    if (modeLocked && countLocked) return config
    const mode = modeLocked
      ? config.symmetry.mode
      : (symmetryModes[Math.floor(rng() * symmetryModes.length)] ?? config.symmetry.mode)
    const count = countLocked
      ? config.symmetry.count
      : Math.min(16, Math.max(2, config.symmetry.count + (rng() > 0.5 ? 1 : -1) * (1 + Math.floor(rng() * 2))))
    return parseArtworkConfig({
      ...config,
      preset: null,
      symmetry: { ...config.symmetry, mode: mode as SymmetryMode, count },
    })
  }

  if (operator === "palette") {
    if (isLocked(locks, "appearance.palette") || isLocked(locks, "appearance")) return config
    let index = Math.floor(rng() * palettes.length)
    if (palettes[index]?.id === config.appearance.palette) index = (index + 1) % palettes.length
    const palette = palettes[index]?.id ?? config.appearance.palette
    return parseArtworkConfig({
      ...config,
      preset: null,
      appearance: { ...config.appearance, palette, colors: [] },
    })
  }

  if (isLocked(locks, "seed")) return config
  const nextSeed = randomSeed(rng)
  return parseArtworkConfig({
    ...config,
    preset: null,
    seed: (nextSeed === config.seed ? `${nextSeed}-${step}` : nextSeed).slice(0, 80),
  })
}

export function mutateChildren(config: ArtworkConfig, step: number): ArtworkConfig[] {
  return mutationOperators.map((operator) => mutate(config, operator, step))
}

/** First unlocked operator, starting at `step`, so auto-evolve keeps moving. */
export function mutateUnlocked(config: ArtworkConfig, step: number): ArtworkConfig {
  for (let offset = 0; offset < mutationOperators.length; offset++) {
    const operator = mutationOperators[(step + offset) % mutationOperators.length] ?? "chaos"
    const next = mutate(config, operator, step)
    if (next.seed !== config.seed || JSON.stringify(next.geometry) !== JSON.stringify(config.geometry) || next.symmetry.mode !== config.symmetry.mode || next.symmetry.count !== config.symmetry.count || next.appearance.palette !== config.appearance.palette) {
      return next
    }
  }
  return config
}

/** Drag in pixels. Horizontal motion turns the piece. Vertical motion shifts chaos. */
export function mutateBiased(config: ArtworkConfig, dx: number, dy: number, step: number): ArtworkConfig {
  const geometry = { ...config.geometry }
  let changed = false
  if (!isLocked(config.locks, "geometry.rotation") && !isLocked(config.locks, "geometry")) {
    geometry.rotation = (config.geometry.rotation + dx * 0.35 + 360) % 360
    changed = true
  }
  if (!isLocked(config.locks, "geometry.chaos") && !isLocked(config.locks, "geometry")) {
    geometry.chaos = clamp01(config.geometry.chaos - dy * 0.004)
    changed = true
  } else if (!isLocked(config.locks, "geometry.flow") && !isLocked(config.locks, "geometry")) {
    geometry.flow = clamp01(config.geometry.flow - dy * 0.004)
    changed = true
  }
  if (!changed) return mutateUnlocked(config, step)
  return parseArtworkConfig({ ...config, preset: null, geometry })
}

export function brushSeed(seed: string, points: readonly { x: number; y: number }[]): string {
  const body = points.map((point) => `${Math.round(point.x)}:${Math.round(point.y)}`).join(",")
  return `brush:${(hashSeed(`${seed}:${body}`) >>> 0).toString(36)}`.slice(0, 80)
}
