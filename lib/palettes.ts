import type { AppearanceParams } from "@/lib/config/schema"
import { colorShift } from "@/lib/engine/paint-context"

export type Palette = {
  id: string
  label: string
  background: string
  colors: readonly string[]
}

export const palettes = [
  {
    id: "bauhaus",
    label: "Bauhaus",
    background: "#f3eee4",
    colors: ["#d7261e", "#f2c014", "#1d4e89", "#161616"],
  },
  {
    id: "mono",
    label: "Mono",
    background: "#f6f6f4",
    colors: ["#111111", "#3d3d3d", "#767676", "#bdbdbd"],
  },
  {
    id: "pastel",
    label: "Pastel",
    background: "#fbf7f2",
    colors: ["#e7a3b8", "#8fbfae", "#e7c98a", "#8eafd4", "#c3aed4"],
  },
  {
    id: "neon",
    label: "Neon",
    background: "#101014",
    colors: ["#39ff14", "#ff2bd6", "#3d7eff", "#ffe14a", "#f4f4f5"],
  },
  {
    id: "earth",
    label: "Earth",
    background: "#efe6d6",
    colors: ["#6b3f2a", "#c47b4a", "#d6a15c", "#3f5c4b", "#1f1a17"],
  },
  {
    id: "midnight",
    label: "Midnight",
    background: "#0e1420",
    colors: ["#d6deeb", "#7aa2f7", "#bb9af7", "#9ece6a", "#e0af68"],
  },
  {
    id: "editorial",
    label: "Editorial",
    background: "#f3f1ec",
    colors: ["#141414", "#c2412d", "#6d645c"],
  },
  {
    id: "play",
    label: "Play",
    background: "#fffdf8",
    colors: ["#ff5a36", "#ffd23f", "#3ddc97", "#3a86ff", "#8338ec"],
  },
] as const satisfies readonly Palette[]

export type PaletteId = (typeof palettes)[number]["id"]

const paletteMap = new Map<string, Palette>(palettes.map((palette) => [palette.id, palette]))

export function getPalette(id: string): Palette {
  return paletteMap.get(id) ?? palettes[0]
}

export function resolveBackground(paletteId: string, background: string): string {
  if (!background || background === "palette") return getPalette(paletteId).background
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(background)) return background
  return getPalette(paletteId).background
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "")
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((channel) => channel + channel)
          .join("")
      : normalized
  const value = Number.parseInt(full, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function rgbToHex(red: number, green: number, blue: number): string {
  const channel = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, "0")
  return `#${channel(red)}${channel(green)}${channel(blue)}`
}

export function mixHex(from: string, to: string, amount: number): string {
  const [fromRed, fromGreen, fromBlue] = hexToRgb(from)
  const [toRed, toGreen, toBlue] = hexToRgb(to)
  const mix = Math.min(1, Math.max(0, amount))
  return rgbToHex(
    fromRed + (toRed - fromRed) * mix,
    fromGreen + (toGreen - fromGreen) * mix,
    fromBlue + (toBlue - fromBlue) * mix,
  )
}

export function invertHex(hex: string): string {
  const [red, green, blue] = hexToRgb(hex)
  return rgbToHex(255 - red, 255 - green, 255 - blue)
}

function saturateHex(hex: string, saturation: number): string {
  const [red, green, blue] = hexToRgb(hex)
  const gray = (red + green + blue) / 3
  const amount = Math.min(2, Math.max(0, saturation))
  return rgbToHex(gray + (red - gray) * amount, gray + (green - gray) * amount, gray + (blue - gray) * amount)
}

export function inkColor(appearance: AppearanceParams, index: number): string {
  const palette = getPalette(appearance.palette)
  const swatches = appearance.colors.length > 0 ? appearance.colors : palette.colors
  const shifted = Math.abs(index + colorShift()) 
  const ink = swatches[shifted % swatches.length] ?? swatches[0] ?? "#111111"
  const paper = resolveBackground(appearance.palette, appearance.background)
  const strength = 0.35 + Math.min(1, Math.max(0, appearance.contrast)) * 0.65
  const mixed = saturateHex(mixHex(paper, ink, strength), appearance.saturation)
  return appearance.invert ? invertHex(mixed) : mixed
}
