import type { ArtworkConfig } from "@/lib/config/schema"
import { generateArtwork } from "@/lib/engine/pipeline"
import type { Geometry } from "@/lib/engine/types"

type Request = { id: number; config: ArtworkConfig }
type Response = { id: number; geometry: Geometry }

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<Request>) => void) | null
  postMessage: (message: Response) => void
}

scope.onmessage = (event) => {
  scope.postMessage({ id: event.data.id, geometry: generateArtwork(event.data.config) })
}
