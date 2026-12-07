import type { ArtworkConfig } from "@/lib/config/schema"
import { generateArtwork } from "@/lib/engine/pipeline"
import type { Geometry } from "@/lib/engine/types"

type Response = { id: number; geometry: Geometry }

let worker: Worker | null = null
let nextId = 1
const waiters = new Map<number, (geometry: Geometry) => void>()

function ensureWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") return null
  if (worker) return worker
  worker = new Worker(new URL("./generate.worker.ts", import.meta.url))
  worker.onmessage = (event: MessageEvent<Response>) => {
    const resolve = waiters.get(event.data.id)
    if (!resolve) return
    waiters.delete(event.data.id)
    resolve(event.data.geometry)
  }
  return worker
}

/** Heavy families generate off the main thread. Others stay synchronous. */
export function requestGeometry(config: ArtworkConfig): Promise<Geometry> {
  const active = ensureWorker()
  if (!active) return Promise.resolve(generateArtwork(config))
  const id = nextId++
  return new Promise((resolve) => {
    waiters.set(id, resolve)
    active.postMessage({ id, config })
  })
}
