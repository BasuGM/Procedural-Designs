"use client"

import { Dices, Download, Expand, Heart, Link, Magnet, Paintbrush, Pause, Play, Redo2, Shuffle, SlidersHorizontal, Sparkles, Undo2 } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import { ControlPanel } from "@/components/studio/control-panel"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSavedSnapshot } from "@/components/saved/saved-provider"
import { studioPath, withBasePath } from "@/lib/config/url"
import { getEngine } from "@/lib/engine/registry"
import { canExportSvg, downloadPng, downloadSvg, exportPresets } from "@/lib/export/raster"
import { canRecordWebm, downloadWebm } from "@/lib/export/webm"
import { favoriteId, toggleFavorite } from "@/lib/saved/library"
import { useStudio } from "@/lib/store/studio"

function subscribeNothing() {
  return () => {}
}

let webmSupport: boolean | undefined

function webmEnabled() {
  webmSupport ??= canRecordWebm()
  return webmSupport
}

export function StudioToolbar() {
  const config = useStudio((state) => state.config)
  const geometry = useStudio((state) => state.geometry)
  const overlay = useStudio((state) => state.overlay)
  const playMode = useStudio((state) => state.playMode)
  const surprise = useStudio((state) => state.surprise)
  const mutateOnce = useStudio((state) => state.mutateOnce)
  const setPlayMode = useStudio((state) => state.setPlayMode)
  const randomizeSeed = useStudio((state) => state.randomizeSeed)
  const undo = useStudio((state) => state.undo)
  const redo = useStudio((state) => state.redo)
  const patchMotion = useStudio((state) => state.patchMotion)
  const setMotion = useStudio((state) => state.setMotion)
  const canUndo = useStudio((state) => state.past.length > 0)
  const canRedo = useStudio((state) => state.future.length > 0)
  const snapshot = useSavedSnapshot()
  const saved = snapshot.favorites.some((entry) => entry.id === favoriteId(config))
  const [copied, setCopied] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [recording, setRecording] = useState(false)
  const webm = useSyncExternalStore(subscribeNothing, webmEnabled, () => false)

  async function share() {
    const url = `${window.location.origin}${withBasePath(studioPath(config))}`
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  function togglePlay() {
    if (config.motion.paused) {
      const moving =
        config.motion.rotate ||
        config.motion.breathe ||
        config.motion.colorCycle ||
        config.motion.wave ||
        config.motion.pulse ||
        config.motion.evolve
      patchMotion(moving ? { paused: false } : { paused: false, rotate: true })
      return
    }
    setMotion("paused", true)
  }

  function toggleFullscreen() {
    const frame = document.querySelector("[data-studio-frame]")
    if (!(frame instanceof HTMLElement)) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void frame.requestFullscreen()
  }

  return (
    <div className="z-10 flex w-full flex-wrap items-center justify-center gap-0.5 border-t border-border bg-background/95 p-1 lg:absolute lg:bottom-4 lg:left-1/2 lg:w-[min(100%-1.5rem,46rem)] lg:-translate-x-1/2 lg:gap-1 lg:rounded-full lg:border lg:bg-background/90 lg:backdrop-blur-md">
      <Sheet>
        <SheetTrigger asChild>
          <Button type="button" size="sm" variant="outline" className="bg-background max-lg:size-9 max-lg:px-0 lg:hidden" aria-label="Controls">
            <SlidersHorizontal />
            <span className="sr-only">Controls</span>
          </Button>
        </SheetTrigger>
        <SheetContent className="w-full gap-0 overflow-hidden p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[22rem]">
          <SheetHeader className="sr-only">
            <SheetTitle>Controls</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1">
            <ControlPanel />
          </div>
        </SheetContent>
      </Sheet>
      <Button type="button" size="sm" className="max-lg:size-9 max-lg:px-0" onClick={surprise}>
        <Sparkles />
        <span className="max-lg:sr-only">Surprise Me</span>
      </Button>
      <Button type="button" size="sm" variant="ghost" className="max-lg:size-9 max-lg:px-0" onClick={mutateOnce}>
        <Shuffle />
        <span className="max-lg:sr-only">Mutate</span>
      </Button>
      <IconButton label="Gravity" pressed={playMode === "gravity"} onClick={() => setPlayMode("gravity")}>
        <Magnet />
      </IconButton>
      <IconButton label="Brush" pressed={playMode === "brush"} onClick={() => setPlayMode("brush")}>
        <Paintbrush />
      </IconButton>
      <IconButton label="Undo" disabled={!canUndo} onClick={undo}>
        <Undo2 />
      </IconButton>
      <IconButton label="Redo" disabled={!canRedo} onClick={redo}>
        <Redo2 />
      </IconButton>
      <IconButton label={config.motion.paused ? "Play" : "Pause"} onClick={togglePlay}>
        {config.motion.paused ? <Play /> : <Pause />}
      </IconButton>
      <label className="flex items-center gap-2 px-2 text-[11px] text-muted-foreground">
        <span className="max-lg:sr-only">Speed</span>
        <input
          aria-label="Speed"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={config.motion.speed}
          onChange={(event) => setMotion("speed", Number(event.target.value))}
          className="w-16 accent-foreground"
        />
      </label>
      <Button
        type="button"
        size="sm"
        variant={saved ? "secondary" : "ghost"}
        className="max-lg:size-9 max-lg:px-0"
        aria-pressed={saved}
        onClick={() =>
          void toggleFavorite({
            id: favoriteId(config),
            title: `${getEngine(config.family).label} ${config.seed}`,
            config,
            savedAt: Date.now(),
          })
        }
      >
        <Heart className={saved ? "fill-current" : undefined} />
        <span className="max-lg:sr-only">{saved ? "Saved" : "Save"}</span>
      </Button>
      <Button type="button" size="sm" variant="ghost" className="max-lg:size-9 max-lg:px-0" aria-label="New seed" onClick={randomizeSeed}>
        <Dices />
        <span className="max-lg:sr-only">New seed</span>
      </Button>
      <IconButton label="Fullscreen" onClick={toggleFullscreen}>
        <Expand />
      </IconButton>
      <div className="relative">
        <Button type="button" size="sm" variant="ghost" className="max-lg:size-9 max-lg:px-0" aria-label="Export" aria-expanded={exportOpen} onClick={() => setExportOpen((open) => !open)}>
          <Download />
          <span className="max-lg:sr-only">Export</span>
        </Button>
        {exportOpen ? (
          <div className="absolute bottom-full left-1/2 z-20 mb-2 flex w-40 -translate-x-1/2 flex-col gap-1 rounded-lg border border-border bg-background p-1 shadow-none">
            {exportPresets.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant="ghost"
                className="justify-start"
                onClick={() => {
                  downloadPng(geometry, config, preset.width, preset.height)
                  setExportOpen(false)
                }}
              >
                {preset.label}
              </Button>
            ))}
            {webm ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="justify-start"
                disabled={recording}
                data-testid="export-webm"
                onClick={() => {
                  setRecording(true)
                  setExportOpen(false)
                  void downloadWebm(geometry, config, overlay).finally(() => setRecording(false))
                }}
              >
                {recording ? "Recording" : "WebM"}
              </Button>
            ) : null}
            {canExportSvg(config) ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="justify-start"
                onClick={() => {
                  downloadSvg(geometry, config, 1600, 1600)
                  setExportOpen(false)
                }}
              >
                SVG
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button type="button" size="sm" variant="ghost" className="max-lg:size-9 max-lg:px-0" aria-label={copied ? "Copied" : "Share"} onClick={() => void share()}>
            <Link />
            <span className="max-lg:sr-only">{copied ? "Copied" : "Share"}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Copy a link that restores this piece</TooltipContent>
      </Tooltip>
    </div>
  )
}

function IconButton({
  label,
  disabled,
  pressed,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  pressed?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant={pressed ? "secondary" : "ghost"}
      className="max-lg:size-9"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}
