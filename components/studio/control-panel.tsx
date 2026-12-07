"use client"

import { Copy, Dices, Lock, LockOpen } from "lucide-react"
import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Toggle } from "@/components/ui/toggle"
import { isFamily, symmetryModes, type GeometryParams } from "@/lib/config/schema"
import { engines, getEngine } from "@/lib/engine/registry"
import type { ControlId } from "@/lib/engine/types"
import { getPalette, palettes, resolveBackground } from "@/lib/palettes"
import { savePalette } from "@/lib/saved/library"
import { presets } from "@/lib/presets"
import { useStudio } from "@/lib/store/studio"
import { cn } from "@/lib/utils"

const geometryFields: {
  id: ControlId
  key: keyof GeometryParams
  label: string
  min: number
  max: number
  step: number
}[] = [
  { id: "density", key: "density", label: "Density", min: 0, max: 1, step: 0.01 },
  { id: "complexity", key: "complexity", label: "Complexity", min: 0, max: 1, step: 0.01 },
  { id: "chaos", key: "chaos", label: "Chaos", min: 0, max: 1, step: 0.01 },
  { id: "curvature", key: "curvature", label: "Curvature", min: 0, max: 1, step: 0.01 },
  { id: "thickness", key: "thickness", label: "Thickness", min: 0, max: 1, step: 0.01 },
  { id: "spacing", key: "spacing", label: "Spacing", min: 0, max: 1, step: 0.01 },
  { id: "rotation", key: "rotation", label: "Rotation", min: 0, max: 360, step: 1 },
  { id: "scaleVariation", key: "scaleVariation", label: "Scale", min: 0, max: 1, step: 0.01 },
  { id: "distortion", key: "distortion", label: "Distortion", min: 0, max: 1, step: 0.01 },
  { id: "flow", key: "flow", label: "Flow", min: 0, max: 1, step: 0.01 },
  { id: "layering", key: "layering", label: "Layering", min: 0, max: 1, step: 0.01 },
]

const backgrounds = [
  { id: "palette", label: "Palette" },
  { id: "#ffffff", label: "White" },
  { id: "#f4efe4", label: "Paper" },
  { id: "#111111", label: "Ink" },
  { id: "#1a1c22", label: "Night" },
]

const modeLabels = {
  none: "None",
  horizontal: "Horizontal",
  vertical: "Vertical",
  radial: "Radial",
  bilateral: "Bilateral",
  quadrant: "Quadrant",
  rotational: "Rotational",
  kaleidoscopic: "Kaleido",
} as const

const motionFlags = [
  { key: "rotate", label: "Rotate" },
  { key: "breathe", label: "Breathe" },
  { key: "colorCycle", label: "Cycle" },
  { key: "wave", label: "Wave" },
  { key: "pulse", label: "Pulse" },
  { key: "evolve", label: "Evolve" },
] as const

function formatValue(id: string, value: number) {
  if (id === "rotation" || id === "symmetryAngle") return `${Math.round(value)}°`
  if (id === "symmetryCount") return String(Math.round(value))
  return value.toFixed(2)
}

export function ControlPanel() {
  const config = useStudio((state) => state.config)
  const setFamily = useStudio((state) => state.setFamily)
  const setGeometry = useStudio((state) => state.setGeometry)
  const setSymmetry = useStudio((state) => state.setSymmetry)
  const setAppearance = useStudio((state) => state.setAppearance)
  const patchAppearance = useStudio((state) => state.patchAppearance)
  const setMotion = useStudio((state) => state.setMotion)
  const setSolver = useStudio((state) => state.setSolver)
  const setFusion = useStudio((state) => state.setFusion)
  const toggleLock = useStudio((state) => state.toggleLock)
  const setSeed = useStudio((state) => state.setSeed)
  const randomizeSeed = useStudio((state) => state.randomizeSeed)
  const applyPreset = useStudio((state) => state.applyPreset)
  const [customHex, setCustomHex] = useState("#c2412d")
  const [paletteNote, setPaletteNote] = useState("")
  const [seedDraft, setSeedDraft] = useState<{ seed: string; value: string } | null>(null)
  const [seedCopied, setSeedCopied] = useState(false)
  const seedValue = seedDraft?.seed === config.seed ? seedDraft.value : config.seed

  const engine = getEngine(config.family)
  const geometryControls = geometryFields.filter((field) => engine.controls.includes(field.id))
  const showCopies =
    config.symmetry.mode === "radial" ||
    config.symmetry.mode === "rotational" ||
    config.symmetry.mode === "kaleidoscopic"
  const palette = getPalette(config.appearance.palette)

  async function copySeed() {
    await navigator.clipboard.writeText(config.seed)
    setSeedCopied(true)
    window.setTimeout(() => setSeedCopied(false), 1400)
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-6 p-5">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <SectionTitle>Pattern</SectionTitle>
            <LockButton
              name="pattern"
              locked={Boolean(config.locks.family)}
              onToggle={() => toggleLock("family")}
            />
          </div>
          <div className="grid gap-1">
            {engines.map((entry) => {
              const active = config.family === entry.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFamily(entry.id)}
                  className={cn(
                    "rounded-md px-3 py-2 text-left transition-colors",
                    active ? "bg-muted" : "hover:bg-muted/70",
                  )}
                >
                  <span className="block text-sm">{entry.label}</span>
                  <span className="block text-xs text-muted-foreground">{entry.description}</span>
                </button>
              )
            })}
          </div>
        </section>

        <Separator />

        <section className="space-y-3">
          <SectionTitle>Mood</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={config.preset === preset.id ? "secondary" : "outline"}
                onClick={() => applyPreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <SectionTitle>Geometry</SectionTitle>
          {geometryControls.map((field) => (
            <ControlSlider
              key={field.id}
              id={field.id}
              label={field.label}
              min={field.min}
              max={field.max}
              step={field.step}
              value={config.geometry[field.key]}
              locked={Boolean(config.locks[`geometry.${field.key}`])}
              onToggleLock={() => toggleLock(`geometry.${field.key}`)}
              onChange={(value) => setGeometry(field.key, value)}
            />
          ))}
        </section>

        <Separator />

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <SectionTitle>Colors</SectionTitle>
            <LockButton
              name="palette"
              locked={Boolean(config.locks["appearance.palette"])}
              onToggle={() => toggleLock("appearance.palette")}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {palettes.map((entry) => {
              const active = config.appearance.palette === entry.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-label={entry.label}
                  aria-pressed={active}
                  title={entry.label}
                  onClick={() => patchAppearance({ palette: entry.id, background: "palette", colors: [] })}
                  className={cn(
                    "size-7 rounded-full border border-border",
                    active && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                  )}
                  style={{ background: entry.colors[0] }}
                />
              )
            })}
          </div>
          <div className="space-y-2">
            <Label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Background
            </Label>
            <div className="flex flex-wrap gap-2">
              {backgrounds.map((entry) => {
                const active = config.appearance.background === entry.id
                const swatch =
                  entry.id === "palette"
                    ? resolveBackground(palette.id, "palette")
                    : entry.id
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAppearance("background", entry.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border border-border px-2 py-1 text-xs",
                      active && "bg-muted",
                    )}
                  >
                    <span className="size-3 rounded-full border border-border" style={{ background: swatch }} />
                    {entry.label}
                  </button>
                )
              })}
            </div>
          </div>
          <ControlSlider
            id="contrast"
            label="Contrast"
            min={0}
            max={1}
            step={0.01}
            value={config.appearance.contrast}
            onChange={(value) => setAppearance("contrast", value)}
          />
          <ControlSlider
            id="opacity"
            label="Opacity"
            min={0.15}
            max={1}
            step={0.01}
            value={config.appearance.opacity}
            onChange={(value) => setAppearance("opacity", value)}
          />
          <ControlSlider
            id="saturation"
            label="Saturation"
            min={0}
            max={2}
            step={0.01}
            value={config.appearance.saturation}
            onChange={(value) => setAppearance("saturation", value)}
          />
          <ControlSlider
            id="grain"
            label="Grain"
            min={0}
            max={1}
            step={0.01}
            value={config.appearance.grain}
            onChange={(value) => setAppearance("grain", value)}
          />
          <ControlSlider
            id="glow"
            label="Glow"
            min={0}
            max={1}
            step={0.01}
            value={config.appearance.glow}
            onChange={(value) => setAppearance("glow", value)}
          />
          <ControlSlider
            id="warp"
            label="Warp"
            min={0}
            max={1}
            step={0.01}
            value={config.appearance.warp}
            onChange={(value) => setAppearance("warp", value)}
          />
          <div className="flex flex-wrap gap-1.5">
            <Toggle
              size="sm"
              variant="outline"
              pressed={config.appearance.invert}
              onPressedChange={(pressed) => setAppearance("invert", pressed)}
            >
              Invert
            </Toggle>
            <Toggle
              size="sm"
              variant="outline"
              pressed={config.appearance.transparent}
              onPressedChange={(pressed) => setAppearance("transparent", pressed)}
            >
              Transparent
            </Toggle>
          </div>
          <div className="space-y-2">
            <Label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Custom colors
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              {config.appearance.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Remove ${color}`}
                  className="size-7 rounded-full border border-border"
                  style={{ background: color }}
                  onClick={() =>
                    setAppearance(
                      "colors",
                      config.appearance.colors.filter((entry) => entry !== color),
                    )
                  }
                />
              ))}
              <input
                aria-label="Custom color"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(customHex) ? customHex : "#c2412d"}
                onChange={(event) => setCustomHex(event.target.value)}
                className="size-8 bg-transparent"
              />
              <input
                aria-label="Hex color"
                value={customHex}
                spellCheck={false}
                onChange={(event) => setCustomHex(event.target.value.slice(0, 7))}
                className="h-8 w-24 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const hex = customHex.startsWith("#") ? customHex : `#${customHex}`
                  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return
                  if (config.appearance.colors.includes(hex.toLowerCase()) || config.appearance.colors.length >= 8) return
                  setAppearance("colors", [...config.appearance.colors, hex.toLowerCase()])
                }}
              >
                Add
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const colors =
                    config.appearance.colors.length > 0
                      ? config.appearance.colors
                      : [...palette.colors]
                  const name =
                    config.appearance.colors.length > 0 ? `Custom ${colors[0] ?? ""}`.trim() : palette.label
                  void savePalette(name, colors).then(() => {
                    setPaletteNote("Saved")
                    window.setTimeout(() => setPaletteNote(""), 1400)
                  })
                }}
              >
                {paletteNote || "Save palette"}
              </Button>
            </div>
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <SectionTitle>Symmetry</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {symmetryModes.map((mode) => (
              <Toggle
                key={mode}
                size="sm"
                variant="outline"
                pressed={config.symmetry.mode === mode}
                onPressedChange={() => setSymmetry("mode", mode)}
              >
                {modeLabels[mode]}
              </Toggle>
            ))}
          </div>
          {showCopies ? (
            <>
              <ControlSlider
                id="symmetryCount"
                label="Reflections"
                min={2}
                max={16}
                step={1}
                value={config.symmetry.count}
                onChange={(value) => setSymmetry("count", Math.round(value))}
              />
              <ControlSlider
                id="symmetryAngle"
                label="Angle"
                min={0}
                max={360}
                step={1}
                value={config.symmetry.angle}
                onChange={(value) => setSymmetry("angle", value)}
              />
            </>
          ) : null}
        </section>

        <Separator />

        {config.family === "labyrinth" || config.family === "circuitry" ? (
          <section className="space-y-3">
            <SectionTitle>Solver</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              <Toggle
                size="sm"
                variant="outline"
                pressed={config.solver === "direct"}
                onPressedChange={() => setSolver("direct")}
              >
                Direct
              </Toggle>
              <Toggle
                size="sm"
                variant="outline"
                pressed={config.solver === "wfc"}
                onPressedChange={() => setSolver("wfc")}
              >
                Collapse
              </Toggle>
            </div>
          </section>
        ) : null}

        <section className="space-y-3">
          <SectionTitle>Fusion</SectionTitle>
          <Label htmlFor="fusion" className="sr-only">
            Fusion partner
          </Label>
          <select
            id="fusion"
            aria-label="Fusion partner"
            value={config.fusion?.family ?? "none"}
            onChange={(event) => {
              const family = event.target.value
              if (!isFamily(family)) {
                setFusion(null)
                return
              }
              setFusion({ family, blend: config.fusion?.blend ?? 0.45 })
            }}
            className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="none">None</option>
            {engines.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
          {config.fusion ? (
            <ControlSlider
              id="blend"
              label="Blend"
              min={0}
              max={1}
              step={0.01}
              value={config.fusion.blend}
              onChange={(value) => setFusion({ family: config.fusion?.family ?? config.family, blend: value })}
            />
          ) : null}
        </section>

        <Separator />

        <section className="space-y-4">
          <SectionTitle>Motion</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {motionFlags.map((flag) => (
              <Toggle
                key={flag.key}
                size="sm"
                variant="outline"
                pressed={config.motion[flag.key]}
                onPressedChange={(pressed) => setMotion(flag.key, pressed)}
              >
                {flag.label}
              </Toggle>
            ))}
          </div>
          <ControlSlider
            id="speed"
            label="Speed"
            min={0}
            max={1}
            step={0.01}
            value={config.motion.speed}
            onChange={(value) => setMotion("speed", value)}
          />
        </section>

        <Separator />

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <SectionTitle>Seed</SectionTitle>
            <LockButton name="seed" locked={Boolean(config.locks.seed)} onToggle={() => toggleLock("seed")} />
          </div>
          <Label htmlFor="seed" className="sr-only">
            Seed
          </Label>
          <input
            id="seed"
            data-testid="seed-input"
            value={seedValue}
            spellCheck={false}
            onChange={(event) =>
              setSeedDraft({ seed: config.seed, value: event.target.value.slice(0, 80) })
            }
            onBlur={() => {
              if (seedDraft?.seed !== config.seed) return
              setSeed(seedDraft.value)
              setSeedDraft(null)
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur()
            }}
            className="h-8 w-full rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={randomizeSeed}>
              <Dices />
              Random
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void copySeed()}>
              <Copy />
              {seedCopied ? "Copied" : "Copy"}
            </Button>
          </div>
        </section>
      </div>
    </ScrollArea>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
      {children}
    </h2>
  )
}

function LockButton({
  name,
  locked,
  onToggle,
}: {
  name: string
  locked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      aria-label={locked ? `Unlock ${name}` : `Lock ${name}`}
      aria-pressed={locked}
      onClick={onToggle}
      className={cn("rounded-md p-1 text-muted-foreground", locked && "text-foreground")}
    >
      {locked ? <Lock size={14} /> : <LockOpen size={14} />}
    </button>
  )
}

function ControlSlider({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  locked,
  onToggleLock,
}: {
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  locked?: boolean
  onToggleLock?: () => void
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-xs text-muted-foreground">
          {label}
        </Label>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{formatValue(id, value)}</span>
        {onToggleLock ? <LockButton name={label} locked={Boolean(locked)} onToggle={onToggleLock} /> : null}
      </div>
      <Slider
        id={id}
        aria-label={label}
        data-testid={id === "density" ? "density-slider" : undefined}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(next) => {
          const incoming = next[0]
          if (incoming === undefined) return
          onChange(incoming)
        }}
      />
    </div>
  )
}
