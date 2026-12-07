import type { GalleryPiece } from "@/lib/catalog"

const emptySequence: readonly GalleryPiece[] = []
let sequence: readonly GalleryPiece[] = emptySequence
const listeners = new Set<() => void>()

export function getViewerSequence(): readonly GalleryPiece[] {
  return sequence
}

export function getServerViewerSequence(): readonly GalleryPiece[] {
  return emptySequence
}

export function setViewerSequence(pieces: readonly GalleryPiece[]) {
  sequence = pieces
  for (const listener of listeners) listener()
}

export function subscribeViewerSequence(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
