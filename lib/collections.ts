import type { Aspect, GalleryPiece } from "@/lib/catalog"
import {
  defaultConfig,
  parseArtworkConfig,
  type ArtworkConfig,
  type Family,
} from "@/lib/config/schema"
import { createRng } from "@/lib/seed/rng"

export type Collection = {
  slug: string
  title: string
  description: string
  items: readonly GalleryPiece[]
}

const aspects: readonly Aspect[] = ["portrait", "landscape", "square", "portrait", "square", "landscape", "square", "portrait"]

type Tune = (config: ArtworkConfig, rng: () => number, index: number) => void

function pieces(
  slug: string,
  titles: readonly string[],
  families: readonly Family[],
  tune: Tune,
): GalleryPiece[] {
  return titles.map((title, index) => {
    const family = families[index] ?? "truchet"
    const rng = createRng(`collection-${slug}-${index}`)
    const config = defaultConfig(family)
    config.seed = `${slug}-${index + 1}`
    tune(config, rng, index)
    return {
      id: `${slug}-${index}`,
      title,
      aspect: aspects[index] ?? "square",
      config: parseArtworkConfig(config),
    }
  })
}

export const collections: readonly Collection[] = [
  {
    slug: "geometry-in-motion",
    title: "Geometry in Motion",
    description: "Orbits, waves, and tiles caught mid-turn.",
    items: pieces(
      "geometry-in-motion",
      ["Turning Ring", "Drift Lattice", "Pendulum", "Arc Traffic", "Slow Rotor", "Wave Tile", "Spin Study", "Crossing Tide"],
      ["orbital", "truchet", "optical", "kaleidoscope", "orbital", "truchet", "honeycomb", "optical"],
      (config, rng, index) => {
        config.geometry.flow = 0.55 + rng() * 0.4
        config.geometry.density = 0.4 + rng() * 0.3
        config.geometry.rotation = (index * 18) % 360
        config.geometry.distortion = 0.15 + rng() * 0.35
        config.motion.rotate = true
        config.appearance.palette = ["midnight", "neon", "play", "editorial"][index % 4] ?? "midnight"
      },
    ),
  },
  {
    slug: "beautiful-chaos",
    title: "Beautiful Chaos",
    description: "Dense fields where the seed is allowed to misbehave.",
    items: pieces(
      "beautiful-chaos",
      ["Scatter", "Broken Grid", "Hot Cells", "Noise Quilt", "Fault", "Static Bloom", "Crowded Yard", "Wild Trace"],
      ["voronoi", "patchwork", "circuitry", "truchet", "voronoi", "optical", "bauhaus", "pixel"],
      (config, rng) => {
        config.geometry.chaos = 0.62 + rng() * 0.38
        config.geometry.density = 0.55 + rng() * 0.35
        config.geometry.complexity = 0.5 + rng() * 0.4
        config.geometry.scaleVariation = 0.45 + rng() * 0.5
        config.appearance.palette = ["play", "neon", "bauhaus", "earth"][Math.floor(rng() * 4)] ?? "play"
        config.appearance.contrast = 0.8
      },
    ),
  },
  {
    slug: "architectural-patterns",
    title: "Architectural Patterns",
    description: "Courts, corridors, and repeating structure.",
    items: pieces(
      "architectural-patterns",
      ["Star Court", "Long Arcade", "Fanlight", "Cloister", "Keystone", "Night Bus", "Column Bay", "Tessellated Hall"],
      ["islamic", "labyrinth", "artdeco", "penrose", "islamic", "circuitry", "artdeco", "honeycomb"],
      (config, rng) => {
        config.geometry.chaos = rng() * 0.12
        config.geometry.complexity = 0.55 + rng() * 0.35
        config.geometry.density = 0.42 + rng() * 0.2
        config.geometry.spacing = 0.12 + rng() * 0.16
        config.appearance.palette = ["editorial", "mono", "earth", "midnight"][Math.floor(rng() * 4)] ?? "editorial"
      },
    ),
  },
  {
    slug: "monochrome-studies",
    title: "Monochrome Studies",
    description: "One ink, and the structure has to carry the picture.",
    items: pieces(
      "monochrome-studies",
      ["Ink Grid", "Charcoal Cell", "Graphite Path", "Soft Black", "Line Weight", "Paper Cut", "Ash Lattice", "Quiet Mass"],
      ["truchet", "voronoi", "labyrinth", "bauhaus", "penrose", "pixel", "honeycomb", "optical"],
      (config, rng) => {
        config.geometry.density = 0.28 + rng() * 0.4
        config.geometry.chaos = rng() * 0.2
        config.geometry.thickness = 0.2 + rng() * 0.35
        config.appearance.palette = "mono"
        config.appearance.contrast = 0.7 + rng() * 0.25
        config.appearance.grain = rng() * 0.12
      },
    ),
  },
  {
    slug: "infinite-symmetry",
    title: "Infinite Symmetry",
    description: "Folds, counts, and centers that repeat.",
    items: pieces(
      "infinite-symmetry",
      ["Eightfold", "Mirror Wheel", "Kite Rose", "Hex Bloom", "Quadrant", "Star Room", "Glass Fan", "Counted Ring"],
      ["kaleidoscope", "islamic", "penrose", "honeycomb", "kaleidoscope", "artdeco", "orbital", "truchet"],
      (config, rng, index) => {
        config.symmetry = {
          mode: index % 2 === 0 ? "kaleidoscopic" : "radial",
          count: 6 + (index % 6),
          angle: index * 5,
        }
        config.geometry.density = 0.4 + rng() * 0.3
        config.geometry.complexity = 0.45 + rng() * 0.35
        config.appearance.palette = ["midnight", "pastel", "play", "neon"][index % 4] ?? "midnight"
      },
    ),
  },
  {
    slug: "organic-geometry",
    title: "Organic Geometry",
    description: "Cells, combs, and curves with a little weather in them.",
    items: pieces(
      "organic-geometry",
      ["Soft Cells", "Wax Lattice", "River Stone", "Fern Grid", "Pollen", "Tide Pool", "Bark Study", "Meadow"],
      ["voronoi", "honeycomb", "truchet", "patchwork", "voronoi", "orbital", "labyrinth", "penrose"],
      (config, rng) => {
        config.geometry.curvature = 0.72 + rng() * 0.28
        config.geometry.flow = 0.45 + rng() * 0.4
        config.geometry.distortion = 0.2 + rng() * 0.35
        config.geometry.chaos = 0.15 + rng() * 0.3
        config.appearance.palette = ["earth", "pastel", "editorial"][Math.floor(rng() * 3)] ?? "earth"
        config.appearance.saturation = 0.75
        config.appearance.grain = 0.08 + rng() * 0.12
      },
    ),
  },
  {
    slug: "bauhaus-revival",
    title: "Bauhaus Revival",
    description: "Primary shapes, hard edges, and a paper ground.",
    items: pieces(
      "bauhaus-revival",
      ["Red Circle", "Yellow Bar", "Studio Floor", "Primary Block", "Construct", "Noon Poster", "Hard Edge", "Color Block"],
      ["bauhaus", "bauhaus", "bauhaus", "bauhaus", "truchet", "bauhaus", "pixel", "bauhaus"],
      (config, rng, index) => {
        config.geometry.density = 0.38 + rng() * 0.28
        config.geometry.curvature = index % 5 === 0 ? 0.2 : 0.9
        config.geometry.chaos = 0.12 + rng() * 0.28
        config.geometry.scaleVariation = 0.35 + rng() * 0.4
        config.appearance.palette = "bauhaus"
        config.appearance.contrast = 0.84
      },
    ),
  },
  {
    slug: "digital-kaleidoscopes",
    title: "Digital Kaleidoscopes",
    description: "Wedges stamped until the center glows.",
    items: pieces(
      "digital-kaleidoscopes",
      ["Night Bloom", "Prism Fold", "Signal Fan", "Neon Axis", "Violet Wheel", "Glass Count", "Ring Study", "Center Light"],
      ["kaleidoscope", "kaleidoscope", "kaleidoscope", "kaleidoscope", "orbital", "islamic", "kaleidoscope", "kaleidoscope"],
      (config, rng, index) => {
        config.symmetry = { mode: "radial", count: 6 + (index % 7), angle: index * 6 }
        config.geometry.density = 0.45 + rng() * 0.35
        config.geometry.complexity = 0.4 + rng() * 0.4
        config.appearance.palette = index % 2 === 0 ? "neon" : "midnight"
        config.appearance.glow = 0.15 + rng() * 0.35
        config.appearance.saturation = 1.15
      },
    ),
  },
  {
    slug: "minimal-compositions",
    title: "Minimal Compositions",
    description: "Few marks, wide margins, and a quiet palette.",
    items: pieces(
      "minimal-compositions",
      ["Open Field", "One Line", "Pale Crossing", "Slow Curve", "Still Water", "Morning Grid", "Ivory Path", "Quiet Margin"],
      ["truchet", "bauhaus", "labyrinth", "orbital", "honeycomb", "truchet", "penrose", "pixel"],
      (config, rng) => {
        config.geometry.density = 0.12 + rng() * 0.18
        config.geometry.chaos = rng() * 0.08
        config.geometry.complexity = 0.1 + rng() * 0.2
        config.geometry.spacing = 0.35 + rng() * 0.3
        config.geometry.thickness = 0.12 + rng() * 0.16
        config.appearance.palette = rng() > 0.5 ? "editorial" : "mono"
        config.appearance.contrast = 0.66 + rng() * 0.2
        config.symmetry = { mode: "none", count: 4, angle: 0 }
      },
    ),
  },
]

const collectionMap = new Map(collections.map((collection) => [collection.slug, collection]))

export function getCollection(slug: string): Collection | undefined {
  return collectionMap.get(slug)
}
