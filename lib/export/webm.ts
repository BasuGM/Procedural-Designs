import type { ArtworkConfig } from "@/lib/config/schema"
import { paintArtwork } from "@/lib/engine/pipeline"
import type { Geometry } from "@/lib/engine/types"

const SIZE = 960
const DURATION = 2000

export function canRecordWebm(): boolean {
  if (typeof MediaRecorder === "undefined") return false
  return (
    MediaRecorder.isTypeSupported("video/webm;codecs=vp9") || MediaRecorder.isTypeSupported("video/webm")
  )
}

function mimeType(): string {
  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) return "video/webm;codecs=vp9"
  return "video/webm"
}

function playingConfig(config: ArtworkConfig): ArtworkConfig {
  const motion = config.motion
  const visual = motion.rotate || motion.breathe || motion.colorCycle || motion.wave || motion.pulse
  return {
    ...config,
    motion: {
      ...motion,
      paused: false,
      evolve: false,
      rotate: visual ? motion.rotate : true,
    },
  }
}

export function downloadWebm(
  geometry: Geometry,
  config: ArtworkConfig,
  overlay: Geometry | null,
): Promise<void> {
  if (!canRecordWebm()) return Promise.resolve()
  const canvas = document.createElement("canvas")
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext("2d")
  if (!context) return Promise.resolve()
  const stream = canvas.captureStream(24)
  const recorder = new MediaRecorder(stream, { mimeType: mimeType() })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve()
  })
  const clip = playingConfig(config)
  recorder.start()
  const started = performance.now()

  return new Promise((resolve) => {
    const frame = (now: number) => {
      const elapsed = now - started
      paintArtwork(context, geometry, clip, SIZE, SIZE, { time: elapsed / 1000, reduced: false }, overlay)
      if (elapsed < DURATION) {
        requestAnimationFrame(frame)
        return
      }
      recorder.stop()
      void stopped.then(() => {
        const blob = new Blob(chunks, { type: "video/webm" })
        const seed = config.seed.replace(/[^\w-]+/g, "").slice(0, 40) || "entropy"
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `entropy-${config.family}-${seed}.webm`
        link.click()
        URL.revokeObjectURL(url)
        resolve()
      })
    }
    requestAnimationFrame(frame)
  })
}
