import { parseArtworkConfig, type ArtworkConfig } from "@/lib/config/schema"

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "")
}

function decodeBase64Url(value: string): string {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/")
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4))
  const binary = atob(normalized + padding)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeConfig(config: ArtworkConfig): string {
  return encodeBase64Url(JSON.stringify(config))
}

export function decodeConfig(value: string): ArtworkConfig {
  try {
    const parsed: unknown = JSON.parse(decodeBase64Url(value))
    return parseArtworkConfig(parsed)
  } catch {
    return parseArtworkConfig(undefined)
  }
}

export function studioPath(config: ArtworkConfig): string {
  return `/studio?c=${encodeConfig(config)}`
}

export function withBasePath(path: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "")
  return `${base}${path}`
}
