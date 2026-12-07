"use client"

import { PanelRight } from "lucide-react"
import { useLayoutEffect, useState } from "react"
import { CanvasStage } from "@/components/studio/canvas-stage"
import { ControlPanel } from "@/components/studio/control-panel"
import { Button } from "@/components/ui/button"
import type { ArtworkConfig } from "@/lib/config/schema"
import { useStudio } from "@/lib/store/studio"
import { cn } from "@/lib/utils"

export function StudioWorkspace({
  initial,
  token,
}: {
  initial: ArtworkConfig
  token: string
}) {
  const hydrate = useStudio((state) => state.hydrate)
  const [open, setOpen] = useState(true)

  useLayoutEffect(() => {
    hydrate(initial, token)
  }, [hydrate, initial, token])

  return (
    <div className="flex h-[calc(100svh-3.5rem)] max-h-[calc(100svh-3.5rem)] w-full shrink-0 overflow-hidden">
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="absolute top-6 right-6 z-10 hidden bg-background lg:inline-flex"
          aria-label={open ? "Hide controls" : "Show controls"}
          onClick={() => setOpen((value) => !value)}
        >
          <PanelRight />
        </Button>
        <CanvasStage />
      </div>
      <aside className={cn("hidden h-full min-h-0 w-[320px] shrink-0 overflow-hidden border-l border-border lg:block", !open && "lg:hidden")}>
        <div className="h-full min-h-0">
          <ControlPanel />
        </div>
      </aside>
    </div>
  )
}
