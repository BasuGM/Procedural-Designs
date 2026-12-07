import type { ArtworkConfig } from "@/lib/config/schema"
import { encodeConfig } from "@/lib/config/url"

export function pieceHref(pathname: string, search: string, config: ArtworkConfig): string {
  const params = new URLSearchParams(search)
  params.set("piece", encodeConfig(config))
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}

export function closePieceHref(pathname: string, search: string): string {
  const params = new URLSearchParams(search)
  params.delete("piece")
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}
