import type { Aspect, GalleryPiece } from "@/lib/catalog"
import {
  defaultConfig,
  families,
  isFamily,
  parseArtworkConfig,
  type ArtworkConfig,
  type Family,
  type GeometryParams,
} from "@/lib/config/schema"
import { engines } from "@/lib/engine/registry"
import { palettes, type PaletteId } from "@/lib/palettes"
import { applyPresetPatch, getPreset, presetIds, presets, type PresetId } from "@/lib/presets"
import { createRng, randomSeed, type Rng } from "@/lib/seed/rng"

export const EXPLORE_PAGE_SIZE = 24

const aspects: readonly Aspect[] = ["portrait", "landscape", "square"]

const titleLeads = [
  "Paper",
  "Soft",
  "Night",
  "Glass",
  "Slow",
  "Bright",
  "Quiet",
  "Pale",
  "Open",
  "Silver",
  "Ivory",
  "Signal",
  "Orbit",
  "Field",
  "Ring",
  "Linen",
  "Noon",
  "Amber",
  "Cedar",
  "Violet",
] as const

const titleTails = [
  "Lattice",
  "Study",
  "Margin",
  "Crossing",
  "Block",
  "Fold",
  "Path",
  "Room",
  "Grid",
  "Bloom",
  "Axis",
  "Curve",
  "Court",
  "Walk",
  "Fan",
  "Map",
  "Quilt",
  "Light",
  "Harbor",
  "Drift",
] as const

export type ExploreFilter = {
  family?: Family
  mood?: PresetId
  palette?: PaletteId
}

export type FacetKind = "family" | "mood" | "palette"

export type FacetHit = {
  kind: FacetKind
  id: string
  label: string
}

export function filterKey(filter: ExploreFilter): string {
  return `${filter.family ?? "any"}:${filter.mood ?? "any"}:${filter.palette ?? "any"}`
}

function isPresetId(value: string): value is PresetId {
  return (presetIds as readonly string[]).includes(value)
}

function isPaletteId(value: string): value is PaletteId {
  return palettes.some((palette) => palette.id === value)
}

export function parseExploreFilter(params: { get(name: string): string | null }): ExploreFilter {
  const family = params.get("family")
  const mood = params.get("mood")
  const palette = params.get("palette")
  return {
    family: family && isFamily(family) ? family : undefined,
    mood: mood && isPresetId(mood) ? mood : undefined,
    palette: palette && isPaletteId(palette) ? palette : undefined,
  }
}

export function searchFacets(query: string): FacetHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const hits: FacetHit[] = []
  for (const engine of engines) {
    if (engine.label.toLowerCase().includes(needle)) {
      hits.push({ kind: "family", id: engine.id, label: engine.label })
    }
  }
  for (const preset of presets) {
    if (preset.label.toLowerCase().includes(needle)) {
      hits.push({ kind: "mood", id: preset.id, label: preset.label })
    }
  }
  for (const palette of palettes) {
    if (palette.label.toLowerCase().includes(needle)) {
      hits.push({ kind: "palette", id: palette.id, label: palette.label })
    }
  }
  return hits
}

function sampleGeometry(rng: Rng, base: GeometryParams): GeometryParams {
  return {
    ...base,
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
}

export function exploreItem(index: number, filter: ExploreFilter): GalleryPiece {
  const rng = createRng(`explore:${filterKey(filter)}:${index}`)
  const family = filter.family ?? families[Math.floor(rng() * families.length)] ?? "truchet"
  const base = defaultConfig(family)
  const paletteId =
    filter.palette ?? palettes[Math.floor(rng() * palettes.length)]?.id ?? base.appearance.palette
  let config: ArtworkConfig = {
    ...base,
    seed: randomSeed(rng),
    geometry: sampleGeometry(rng, base.geometry),
    symmetry:
      family === "kaleidoscope"
        ? { mode: "radial", count: 5 + Math.floor(rng() * 7), angle: Math.round(rng() * 8) * 15 }
        : {
            mode: rng() > 0.72 ? "none" : rng() > 0.5 ? "radial" : "vertical",
            count: 4 + Math.floor(rng() * 6),
            angle: Math.round(rng() * 8) * 15,
          },
    appearance: {
      ...base.appearance,
      palette: paletteId,
      background: "palette",
      contrast: 0.62 + rng() * 0.3,
      opacity: 0.9 + rng() * 0.1,
      saturation: 0.8 + rng() * 0.5,
      grain: rng() * 0.16,
      glow: rng() * 0.2,
    },
    motion: { ...base.motion, paused: true },
    preset: null,
  }

  if (filter.mood) {
    const preset = getPreset(filter.mood)
    if (preset) config = applyPresetPatch(config, preset)
  }

  config = parseArtworkConfig({
    ...config,
    family,
    appearance: {
      ...config.appearance,
      palette: filter.palette ?? config.appearance.palette,
    },
  })

  const lead = titleLeads[Math.floor(rng() * titleLeads.length)] ?? "Quiet"
  const tail = titleTails[Math.floor(rng() * titleTails.length)] ?? "Study"

  return {
    id: `explore-${filterKey(filter)}-${index}`,
    title: `${lead} ${tail}`,
    aspect: aspects[index % aspects.length] ?? "square",
    config,
  }
}

export function explorePage(filter: ExploreFilter, page: number): GalleryPiece[] {
  const start = Math.max(0, page) * EXPLORE_PAGE_SIZE
  return Array.from({ length: EXPLORE_PAGE_SIZE }, (_, offset) => exploreItem(start + offset, filter))
}
