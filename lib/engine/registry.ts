import type { Family } from "@/lib/config/schema"
import { artDecoEngine } from "@/lib/engines/artdeco"
import { bauhausEngine } from "@/lib/engines/bauhaus"
import { circuitryEngine } from "@/lib/engines/circuitry"
import { honeycombEngine } from "@/lib/engines/honeycomb"
import { islamicEngine } from "@/lib/engines/islamic"
import { kaleidoscopeEngine } from "@/lib/engines/kaleidoscope"
import { labyrinthEngine } from "@/lib/engines/labyrinth"
import { opticalEngine } from "@/lib/engines/optical"
import { orbitalEngine } from "@/lib/engines/orbital"
import { patchworkEngine } from "@/lib/engines/patchwork"
import { penroseEngine } from "@/lib/engines/penrose"
import { pixelEngine } from "@/lib/engines/pixel"
import { truchetEngine } from "@/lib/engines/truchet"
import { voronoiEngine } from "@/lib/engines/voronoi"
import type { PatternEngine } from "@/lib/engine/types"

export const engines: readonly PatternEngine[] = [
  truchetEngine,
  bauhausEngine,
  kaleidoscopeEngine,
  voronoiEngine,
  honeycombEngine,
  islamicEngine,
  labyrinthEngine,
  orbitalEngine,
  pixelEngine,
  artDecoEngine,
  penroseEngine,
  circuitryEngine,
  opticalEngine,
  patchworkEngine,
]

export function getEngine(family: Family): PatternEngine {
  return engines.find((engine) => engine.id === family) ?? truchetEngine
}
