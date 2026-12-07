import type { ArtworkConfig, GeometryParams, MotionParams } from "@/lib/config/schema"

export const presetIds = [
  "minimalist",
  "playful",
  "retro",
  "monochrome",
  "neon",
  "organic",
  "psychedelic",
  "luxury",
  "cyberpunk",
  "futuristic",
  "brutalist",
  "pastel",
  "editorial",
  "earthy",
  "abstract",
] as const

export type PresetId = (typeof presetIds)[number]

export type PresetPatch = {
  geometry?: Partial<GeometryParams>
  symmetry?: Partial<ArtworkConfig["symmetry"]>
  appearance?: Partial<ArtworkConfig["appearance"]>
  motion?: Partial<MotionParams>
}

export type Preset = {
  id: PresetId
  label: string
  patch: PresetPatch
}

export const presets: readonly Preset[] = [
  {
    id: "minimalist",
    label: "Minimalist",
    patch: {
      geometry: {
        density: 0.22,
        chaos: 0.04,
        complexity: 0.18,
        thickness: 0.16,
        spacing: 0.42,
        curvature: 1,
        scaleVariation: 0.12,
        rotation: 0,
      },
      appearance: { palette: "editorial", contrast: 0.86, opacity: 1, background: "palette" },
      symmetry: { mode: "none" },
    },
  },
  {
    id: "playful",
    label: "Playful",
    patch: {
      geometry: {
        density: 0.58,
        chaos: 0.42,
        complexity: 0.62,
        thickness: 0.4,
        scaleVariation: 0.72,
        curvature: 0.9,
      },
      appearance: { palette: "play", contrast: 0.84, opacity: 1, background: "palette" },
    },
  },
  {
    id: "retro",
    label: "Retro",
    patch: {
      geometry: {
        density: 0.46,
        chaos: 0.22,
        curvature: 0.18,
        thickness: 0.58,
        complexity: 0.4,
        spacing: 0.2,
      },
      appearance: { palette: "earth", contrast: 0.76, opacity: 1, background: "palette" },
    },
  },
  {
    id: "monochrome",
    label: "Monochrome",
    patch: {
      geometry: { density: 0.48, chaos: 0.16, thickness: 0.28, curvature: 1 },
      appearance: { palette: "mono", contrast: 0.92, opacity: 1, background: "palette" },
    },
  },
  {
    id: "neon",
    label: "Neon",
    patch: {
      geometry: { density: 0.6, chaos: 0.32, thickness: 0.26, curvature: 1 },
      appearance: { palette: "neon", contrast: 0.96, opacity: 1, background: "palette" },
      symmetry: { mode: "radial", count: 8 },
    },
  },
  {
    id: "organic",
    label: "Organic",
    patch: {
      geometry: {
        density: 0.4,
        chaos: 0.52,
        curvature: 1,
        spacing: 0.28,
        complexity: 0.5,
        thickness: 0.3,
      },
      appearance: { palette: "earth", contrast: 0.7, opacity: 1, background: "palette" },
    },
  },
  {
    id: "psychedelic",
    label: "Psychedelic",
    patch: {
      geometry: { density: 0.66, chaos: 0.58, distortion: 0.62, flow: 0.7, curvature: 1 },
      appearance: { palette: "play", contrast: 0.94, saturation: 1.6, glow: 0.35, background: "palette" },
      motion: { colorCycle: true, pulse: true, speed: 0.62 },
      symmetry: { mode: "kaleidoscopic", count: 8 },
    },
  },
  {
    id: "luxury",
    label: "Luxury",
    patch: {
      geometry: { density: 0.36, chaos: 0.08, thickness: 0.22, spacing: 0.34, layering: 0.55 },
      appearance: { palette: "earth", contrast: 0.8, saturation: 0.85, background: "#1a140f" },
    },
  },
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    patch: {
      geometry: { density: 0.62, chaos: 0.34, thickness: 0.2, distortion: 0.22 },
      appearance: { palette: "neon", contrast: 1, saturation: 1.4, glow: 0.55, background: "palette" },
      motion: { pulse: true, speed: 0.5 },
    },
  },
  {
    id: "futuristic",
    label: "Futuristic",
    patch: {
      geometry: { density: 0.48, chaos: 0.12, curvature: 1, flow: 0.55, thickness: 0.18 },
      appearance: { palette: "midnight", contrast: 0.9, glow: 0.28, background: "palette" },
      symmetry: { mode: "radial", count: 6 },
    },
  },
  {
    id: "brutalist",
    label: "Brutalist",
    patch: {
      geometry: { density: 0.4, chaos: 0.05, curvature: 0, thickness: 0.72, spacing: 0.08, rotation: 0 },
      appearance: { palette: "mono", contrast: 1, saturation: 0, background: "#e7e4dc" },
    },
  },
  {
    id: "pastel",
    label: "Pastel",
    patch: {
      geometry: { density: 0.42, chaos: 0.2, curvature: 0.95, thickness: 0.24 },
      appearance: { palette: "pastel", contrast: 0.62, saturation: 0.9, background: "palette" },
    },
  },
  {
    id: "editorial",
    label: "Editorial",
    patch: {
      geometry: { density: 0.34, chaos: 0.1, spacing: 0.36, thickness: 0.2, rotation: 0 },
      appearance: { palette: "editorial", contrast: 0.88, saturation: 0.75, background: "palette" },
      symmetry: { mode: "none" },
    },
  },
  {
    id: "earthy",
    label: "Earthy",
    patch: {
      geometry: { density: 0.46, chaos: 0.3, curvature: 0.7, distortion: 0.28, flow: 0.4 },
      appearance: { palette: "earth", contrast: 0.74, saturation: 0.8, grain: 0.18, background: "palette" },
    },
  },
  {
    id: "abstract",
    label: "Abstract",
    patch: {
      geometry: { density: 0.55, chaos: 0.48, complexity: 0.7, distortion: 0.4, scaleVariation: 0.8 },
      appearance: { palette: "play", contrast: 0.82, background: "palette" },
      symmetry: { mode: "quadrant" },
    },
  },
]

export function getPreset(id: string): Preset | undefined {
  return presets.find((preset) => preset.id === id)
}

export function applyPresetPatch(config: ArtworkConfig, preset: Preset): ArtworkConfig {
  return {
    ...config,
    geometry: { ...config.geometry, ...preset.patch.geometry },
    symmetry: { ...config.symmetry, ...preset.patch.symmetry },
    appearance: { ...config.appearance, ...preset.patch.appearance },
    motion: { ...config.motion, ...preset.patch.motion },
    preset: preset.id,
  }
}
