export type Point = { x: number; y: number }

function clipHalfPlane(poly: Point[], site: Point, other: Point): Point[] {
  if (poly.length === 0) return []
  const midX = (site.x + other.x) / 2
  const midY = (site.y + other.y) / 2
  const normalX = site.x - other.x
  const normalY = site.y - other.y
  const side = (point: Point) => (point.x - midX) * normalX + (point.y - midY) * normalY
  const inside = (point: Point) => side(point) >= -1e-8
  const intersection = (from: Point, to: Point): Point => {
    const fromSide = side(from)
    const toSide = side(to)
    const t = fromSide / (fromSide - toSide)
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
  }

  const next: Point[] = []
  for (let index = 0; index < poly.length; index++) {
    const current = poly[index]
    const following = poly[(index + 1) % poly.length]
    if (!current || !following) continue
    const currentInside = inside(current)
    const followingInside = inside(following)
    if (currentInside && followingInside) next.push(following)
    else if (currentInside && !followingInside) next.push(intersection(current, following))
    else if (!currentInside && followingInside) {
      next.push(intersection(current, following))
      next.push(following)
    }
  }
  return next
}

/** Clipped Voronoi cell for one site against the unit square. */
export function voronoiCell(site: Point, sites: readonly Point[]): Point[] {
  let polygon: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ]
  for (const other of sites) {
    if (other === site) continue
    if (Math.hypot(other.x - site.x, other.y - site.y) < 1e-6) continue
    polygon = clipHalfPlane(polygon, site, other)
    if (polygon.length < 3) return []
  }
  return polygon
}
