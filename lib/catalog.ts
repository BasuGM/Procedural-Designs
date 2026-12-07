import { defaultConfig, type ArtworkConfig, type Family } from "@/lib/config/schema"
import { createRng } from "@/lib/seed/rng"

export type GroupId = "quiet" | "bold" | "radial"
export type Aspect = "portrait" | "landscape" | "square"

export type GalleryPiece = {
  id: string
  title: string
  aspect: Aspect
  config: ArtworkConfig
}

export type CatalogItem = GalleryPiece & {
  group: GroupId
}

export const groups: readonly { id: GroupId; title: string; description: string }[] = [
  {
    id: "quiet",
    title: "Quiet Geometry",
    description: "Sparse structure, paper tones, and room to breathe.",
  },
  {
    id: "bold",
    title: "Bold Color",
    description: "Primary shapes and confident color.",
  },
  {
    id: "radial",
    title: "Radial Studies",
    description: "Symmetry folded around a single center.",
  },
]

const aspects: Aspect[] = ["portrait", "landscape", "square", "portrait", "square", "landscape"]

const quietTitles = [
  "Paper Orbit",
  "Soft Lattice",
  "Morning Grid",
  "Still Water",
  "Linen Study",
  "Pale Crossing",
  "Quiet Margin",
  "Ivory Path",
  "Slow Curve",
  "Open Field",
]

const boldTitles = [
  "Primary Block",
  "Red Circle",
  "Yellow Bar",
  "Studio Floor",
  "Hard Edge",
  "Color Block",
  "Signal Shape",
  "Noon Poster",
  "Construct",
  "Bright Mass",
]

const radialTitles = [
  "Eightfold",
  "Night Bloom",
  "Prism Fold",
  "Ring Study",
  "Center Light",
  "Mirror Wheel",
  "Violet Axis",
  "Star Room",
  "Orbit",
  "Glass Fan",
]

function piece(
  group: GroupId,
  index: number,
  title: string,
  family: Family,
  tune: (config: ArtworkConfig, rng: () => number) => void,
): CatalogItem {
  const rng = createRng(`catalog-${group}-${index}`)
  const config = defaultConfig(family)
  config.seed = `${group}-${title.toLowerCase().replaceAll(" ", "-")}`
  tune(config, rng)
  return {
    id: `${group}-${index}`,
    title,
    group,
    aspect: aspects[index % aspects.length] ?? "square",
    config,
  }
}

const quiet = quietTitles.map((title, index) =>
  piece("quiet", index, title, index % 3 === 2 ? "bauhaus" : "truchet", (config, rng) => {
    const palettes = ["editorial", "mono", "pastel", "earth"]
    config.geometry.density = 0.16 + rng() * 0.26
    config.geometry.chaos = rng() * 0.1
    config.geometry.complexity = 0.12 + rng() * 0.22
    config.geometry.curvature = 0.78 + rng() * 0.22
    config.geometry.thickness = 0.14 + rng() * 0.18
    config.geometry.spacing = 0.22 + rng() * 0.34
    config.geometry.rotation = [0, 0, 15, 90][index % 4] ?? 0
    config.geometry.scaleVariation = 0.08 + rng() * 0.25
    config.appearance.palette = palettes[index % palettes.length] ?? "editorial"
    config.appearance.contrast = 0.74 + rng() * 0.18
    config.symmetry = { mode: "none", count: 6, angle: 0 }
  }),
)

const bold = boldTitles.map((title, index) =>
  piece("bold", index, title, index % 4 === 3 ? "truchet" : "bauhaus", (config, rng) => {
    const palettes = ["bauhaus", "play", "earth", "editorial"]
    config.geometry.density = 0.42 + rng() * 0.28
    config.geometry.chaos = 0.18 + rng() * 0.35
    config.geometry.complexity = 0.4 + rng() * 0.4
    config.geometry.curvature = index % 4 === 3 ? 0.3 + rng() * 0.4 : 0.85
    config.geometry.thickness = 0.32 + rng() * 0.3
    config.geometry.spacing = 0.08 + rng() * 0.22
    config.geometry.scaleVariation = 0.35 + rng() * 0.45
    config.geometry.rotation = [0, 12, 0, 90][index % 4] ?? 0
    config.appearance.palette = palettes[index % palettes.length] ?? "bauhaus"
    config.appearance.contrast = 0.78 + rng() * 0.16
    config.symmetry = { mode: index % 5 === 0 ? "vertical" : "none", count: 6, angle: 0 }
  }),
)

const radial = radialTitles.map((title, index) =>
  piece("radial", index, title, "kaleidoscope", (config, rng) => {
    const palettes = ["midnight", "neon", "play", "pastel", "editorial"]
    const count = 6 + (index % 6)
    config.geometry.density = 0.38 + rng() * 0.34
    config.geometry.chaos = 0.12 + rng() * 0.4
    config.geometry.complexity = 0.3 + rng() * 0.45
    config.geometry.thickness = 0.16 + rng() * 0.28
    config.geometry.scaleVariation = 0.25 + rng() * 0.5
    config.geometry.spacing = 0.05 + rng() * 0.15
    config.appearance.palette = palettes[index % palettes.length] ?? "midnight"
    config.appearance.contrast = 0.8 + rng() * 0.16
    config.symmetry = { mode: "radial", count, angle: (index % 4) * 8 }
  }),
)

const studies: readonly [GroupId, string, Family][] = [
  ["bold", "Cell Field", "voronoi"],
  ["quiet", "Soft Cells", "voronoi"],
  ["quiet", "Wax Lattice", "honeycomb"],
  ["radial", "Hex Bloom", "honeycomb"],
  ["bold", "Star Court", "islamic"],
  ["radial", "Eightfold Star", "islamic"],
  ["quiet", "Hedge Walk", "labyrinth"],
  ["quiet", "Long Corridor", "labyrinth"],
  ["radial", "Ring Study II", "orbital"],
  ["bold", "Crossing Orbits", "orbital"],
  ["quiet", "Block Study", "pixel"],
  ["bold", "Signal Grid", "pixel"],
  ["bold", "Sunburst Room", "artdeco"],
  ["radial", "Fan Light", "artdeco"],
  ["radial", "Kite Field", "penrose"],
  ["quiet", "Dart Study", "penrose"],
  ["bold", "Trace Map", "circuitry"],
  ["quiet", "Night Bus", "circuitry"],
  ["bold", "Cafe Wall", "optical"],
  ["quiet", "Shifted Bands", "optical"],
  ["bold", "Quilt", "patchwork"],
  ["quiet", "Scrap Study", "patchwork"],
]

const studyItems = studies.map(([group, title, family], index) =>
  piece(group, 100 + index, title, family, (config, rng) => {
    config.geometry.density = 0.28 + rng() * 0.4
    config.geometry.complexity = 0.3 + rng() * 0.45
    config.geometry.chaos = rng() * 0.35
    config.geometry.distortion = rng() * 0.35
    config.geometry.flow = 0.2 + rng() * 0.45
    config.geometry.layering = 0.25 + rng() * 0.5
    config.geometry.thickness = 0.16 + rng() * 0.28
    config.geometry.spacing = 0.08 + rng() * 0.24
    config.appearance.palette = ["editorial", "midnight", "earth", "play", "bauhaus", "mono"][index % 6] ?? "editorial"
    config.appearance.contrast = 0.72 + rng() * 0.2
    config.symmetry =
      group === "radial"
        ? { mode: "radial", count: 6 + (index % 4), angle: 0 }
        : { mode: "none", count: 6, angle: 0 }
  }),
)

export const catalog: readonly CatalogItem[] = [...quiet, ...bold, ...radial, ...studyItems]

export const featured: CatalogItem = catalog.find((item) => item.id === "bold-1") ?? catalog[0]
