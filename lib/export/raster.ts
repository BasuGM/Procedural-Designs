import type { ArtworkConfig } from "@/lib/config/schema"
import { paintArtwork } from "@/lib/engine/pipeline"
import { getEngine } from "@/lib/engine/registry"
import type { Geometry } from "@/lib/engine/types"

export const exportPresets = [
  { id: "square", label: "PNG Square", width: 1600, height: 1600 },
  { id: "desktop", label: "PNG Desktop", width: 1920, height: 1080 },
  { id: "phone", label: "PNG Phone", width: 1080, height: 1920 },
  { id: "4k", label: "PNG 4K", width: 3840, height: 2160 },
] as const

export type ExportPresetId = (typeof exportPresets)[number]["id"]

function filename(config: ArtworkConfig, extension: string): string {
  const seed = config.seed.replace(/[^\w-]+/g, "").slice(0, 40) || "entropy"
  return `entropy-${config.family}-${seed}.${extension}`
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export function downloadPng(geometry: Geometry, config: ArtworkConfig, width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) return
  paintArtwork(context, geometry, config, width, height)
  canvas.toBlob((blob) => {
    if (!blob) return
    saveBlob(blob, filename(config, "png"))
  }, "image/png")
}

export function canExportSvg(config: ArtworkConfig): boolean {
  return typeof getEngine(config.family).toSvg === "function"
}

export function downloadSvg(geometry: Geometry, config: ArtworkConfig, width: number, height: number) {
  const svg = getEngine(config.family).toSvg?.(geometry, config, width, height)
  if (!svg) return
  saveBlob(new Blob([svg], { type: "image/svg+xml" }), filename(config, "svg"))
}
