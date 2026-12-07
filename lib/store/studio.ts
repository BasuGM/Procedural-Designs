import { create } from "zustand"
import {
  parseArtworkConfig,
  type AppearanceParams,
  type ArtworkConfig,
  type Family,
  type FusionParams,
  type GeometryParams,
  type MotionParams,
  type Solver,
  type SymmetryParams,
} from "@/lib/config/schema"
import { brushSeed, mutate, mutateBiased, mutateUnlocked } from "@/lib/evolve/mutate"
import { partnerConfig } from "@/lib/engine/fusion"
import { generateArtwork, structureSignature, usesWorker } from "@/lib/engine/pipeline"
import { requestGeometry } from "@/lib/engine/worker-client"
import type { Geometry } from "@/lib/engine/types"
import { applyPresetPatch, getPreset } from "@/lib/presets"
import { createRng, hashSeed, randomSeed } from "@/lib/seed/rng"
import { freshSurprise } from "@/lib/surprise"

export type PlayMode = "none" | "gravity" | "brush"

type CommitOptions = {
  record?: boolean
  token?: string
}

type StudioState = {
  config: ArtworkConfig
  geometry: Geometry
  overlay: Geometry | null
  generation: number
  token: string
  past: ArtworkConfig[]
  future: ArtworkConfig[]
  evolveStep: number
  playMode: PlayMode
  hydrate: (config: ArtworkConfig, token: string) => void
  setFamily: (family: Family) => void
  setGeometry: <K extends keyof GeometryParams>(key: K, value: GeometryParams[K]) => void
  setSymmetry: <K extends keyof SymmetryParams>(key: K, value: SymmetryParams[K]) => void
  setAppearance: <K extends keyof AppearanceParams>(key: K, value: AppearanceParams[K]) => void
  patchAppearance: (patch: Partial<AppearanceParams>) => void
  setMotion: <K extends keyof MotionParams>(key: K, value: MotionParams[K]) => void
  patchMotion: (patch: Partial<MotionParams>) => void
  setSeed: (seed: string) => void
  setSolver: (solver: Solver) => void
  setFusion: (fusion: FusionParams | null) => void
  randomizeSeed: () => void
  surprise: () => void
  applyPreset: (id: string) => void
  toggleLock: (key: string) => void
  undo: () => void
  redo: () => void
  mutateOnce: () => void
  evolveTick: () => void
  setPlayMode: (mode: PlayMode) => void
  nudgeFromDrag: (dx: number, dy: number) => void
  applyBrush: (points: readonly { x: number; y: number }[]) => void
}

const initial = parseArtworkConfig(undefined)
const HISTORY_LIMIT = 50

export const useStudio = create<StudioState>((set, get) => {
  const commit = (config: ArtworkConfig, options: CommitOptions = {}) => {
    const parsed = parseArtworkConfig(config)
    const current = get()
    const record = options.record !== false
    const past = record ? [...current.past, current.config].slice(-HISTORY_LIMIT) : current.past
    const future = record ? [] : current.future
    const token = options.token ?? current.token
    if (record && typeof indexedDB !== "undefined") {
      void import("@/lib/saved/library").then((mod) => mod.scheduleRecent(parsed))
    }

    const sameStructure = structureSignature(current.config) === structureSignature(parsed)

    if (sameStructure) {
      set({ config: parsed, past, future, token })
      return
    }

    const generation = current.generation + 1
    const partner = partnerConfig(parsed)
    const asyncPrimary = usesWorker(parsed) && typeof window !== "undefined"
    const asyncPartner = Boolean(partner && usesWorker(partner) && typeof window !== "undefined")

    if (asyncPrimary || asyncPartner) {
      set({
        config: parsed,
        generation,
        past,
        future,
        token,
        overlay: partner ? current.overlay : null,
      })
      void (async () => {
        const geometry = asyncPrimary ? await requestGeometry(parsed) : generateArtwork(parsed)
        const overlay = partner ? (asyncPartner ? await requestGeometry(partner) : generateArtwork(partner)) : null
        if (get().generation !== generation) return
        set({ geometry, overlay })
      })()
      return
    }

    const geometry = generateArtwork(parsed)
    const overlay = partner ? generateArtwork(partner) : null
    if (get().generation !== current.generation) return
    set({ config: parsed, geometry, overlay, generation, past, future, token })
  }

  return {
    config: initial,
    geometry: generateArtwork(initial),
    overlay: null,
    generation: 1,
    token: "",
    past: [],
    future: [],
    evolveStep: 0,
    playMode: "none",
    hydrate: (config, token) => {
      if (get().token === token) return
      set({ past: [], future: [], evolveStep: 0, playMode: "none" })
      commit(config, { token, record: false })
    },
    setFamily: (family) => {
      const current = get().config
      commit({
        ...current,
        family,
        preset: null,
        symmetry:
          family === "kaleidoscope" && current.symmetry.mode === "none"
            ? { ...current.symmetry, mode: "radial", count: Math.max(6, current.symmetry.count) }
            : current.symmetry,
      })
    },
    setGeometry: (key, value) => {
      const current = get().config
      commit({
        ...current,
        preset: null,
        geometry: { ...current.geometry, [key]: value },
      })
    },
    setSymmetry: (key, value) => {
      const current = get().config
      commit({
        ...current,
        preset: null,
        symmetry: { ...current.symmetry, [key]: value },
      })
    },
    setAppearance: (key, value) => {
      const current = get().config
      commit({
        ...current,
        preset: null,
        appearance: { ...current.appearance, [key]: value },
      })
    },
    patchAppearance: (patch) => {
      const current = get().config
      commit({
        ...current,
        preset: null,
        appearance: { ...current.appearance, ...patch },
      })
    },
    setMotion: (key, value) => {
      const current = get().config
      commit({
        ...current,
        motion: { ...current.motion, [key]: value },
      })
    },
    patchMotion: (patch) => {
      const current = get().config
      commit({
        ...current,
        motion: { ...current.motion, ...patch },
      })
    },
    setSolver: (solver) => {
      const current = get().config
      if (current.solver === solver) return
      commit({ ...current, solver, preset: null })
    },
    setFusion: (fusion) => {
      const current = get().config
      commit({ ...current, fusion, preset: null })
    },
    setSeed: (seed) => {
      const trimmed = seed.trim().slice(0, 80)
      if (!trimmed) return
      const current = get().config
      if (trimmed === current.seed) return
      commit({ ...current, seed: trimmed, preset: null })
    },
    randomizeSeed: () => {
      const current = get().config
      const rng = createRng(`${Date.now()}-${performance.now()}`)
      commit({ ...current, seed: randomSeed(rng), preset: null })
    },
    surprise: () => {
      commit(freshSurprise(get().config))
    },
    applyPreset: (id) => {
      const preset = getPreset(id)
      if (!preset) return
      commit(applyPresetPatch(get().config, preset))
    },
    toggleLock: (key) => {
      const current = get().config
      const locks = { ...current.locks }
      if (locks[key]) delete locks[key]
      else locks[key] = true
      commit({ ...current, locks })
    },
    undo: () => {
      const state = get()
      const previous = state.past[state.past.length - 1]
      if (!previous) return
      set({
        past: state.past.slice(0, -1),
        future: [state.config, ...state.future].slice(0, HISTORY_LIMIT),
      })
      commit(previous, { record: false })
    },
    redo: () => {
      const state = get()
      const next = state.future[0]
      if (!next) return
      set({
        future: state.future.slice(1),
        past: [...state.past, state.config].slice(-HISTORY_LIMIT),
      })
      commit(next, { record: false })
    },
    mutateOnce: () => {
      const step = Math.floor(performance.now())
      commit(mutateUnlocked(get().config, step))
    },
    evolveTick: () => {
      const state = get()
      if (!state.config.motion.evolve || state.config.motion.paused) return
      const step = state.evolveStep
      set({ evolveStep: step + 1 })
      commit(mutateUnlocked(state.config, step), { record: false })
    },
    setPlayMode: (mode) => {
      set({ playMode: get().playMode === mode ? "none" : mode })
    },
    nudgeFromDrag: (dx, dy) => {
      const step = Math.round(dx * 10) * 1000 + Math.round(dy)
      commit(mutateBiased(get().config, dx, dy, step))
    },
    applyBrush: (points) => {
      if (points.length < 2) return
      const current = get().config
      const seedLocked = Boolean(current.locks.seed)
      const brushed = brushSeed(current.seed, points)
      if (!seedLocked) {
        if (brushed === current.seed) return
        commit({ ...current, seed: brushed, preset: null })
        return
      }
      const step = hashSeed(brushed) % 997
      const nudged = mutate(current, "chaos", step)
      commit(nudged.geometry.chaos === current.geometry.chaos ? mutateUnlocked(current, step) : nudged)
    },
  }
})
