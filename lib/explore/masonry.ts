import type { Aspect } from "@/lib/catalog"

export const MASONRY_GAP = 20
export const MASONRY_CAPTION = 68
export const MASONRY_ROW_GAP = 24

export type PlacedItem = {
  index: number
  x: number
  y: number
  width: number
  height: number
  imageHeight: number
}

export function columnCountForViewport(viewportWidth: number): number {
  if (viewportWidth >= 1280) return 3
  if (viewportWidth >= 640) return 2
  return 1
}

export function imageHeightForAspect(aspect: Aspect, width: number): number {
  if (aspect === "portrait") return width * (4 / 3)
  if (aspect === "landscape") return width * (3 / 4)
  return width
}

export function placeMasonry(
  aspects: readonly Aspect[],
  containerWidth: number,
  viewportWidth: number,
): { placed: PlacedItem[]; height: number } {
  const width = Math.max(0, containerWidth)
  const columns = columnCountForViewport(viewportWidth)
  if (width < 1 || aspects.length === 0) return { placed: [], height: 0 }

  const columnWidth = (width - MASONRY_GAP * (columns - 1)) / columns
  const columnHeights = Array.from({ length: columns }, () => 0)
  const placed: PlacedItem[] = []

  aspects.forEach((aspect, index) => {
    let column = 0
    for (let next = 1; next < columns; next += 1) {
      if ((columnHeights[next] ?? 0) < (columnHeights[column] ?? 0)) column = next
    }
    const imageHeight = imageHeightForAspect(aspect, columnWidth)
    const block = imageHeight + MASONRY_CAPTION
    const y = columnHeights[column] ?? 0
    placed.push({
      index,
      x: column * (columnWidth + MASONRY_GAP),
      y,
      width: columnWidth,
      height: block,
      imageHeight,
    })
    columnHeights[column] = y + block + MASONRY_ROW_GAP
  })

  const tallest = Math.max(...columnHeights)
  return { placed, height: Math.max(0, tallest - MASONRY_ROW_GAP) }
}

export function itemsInView(
  items: readonly PlacedItem[],
  top: number,
  bottom: number,
): PlacedItem[] {
  return items.filter((item) => item.y + item.height >= top && item.y <= bottom)
}
