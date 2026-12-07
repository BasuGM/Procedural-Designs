"use client"

import { useSearchParams } from "next/navigation"
import { StudioWorkspace } from "@/components/studio/studio-workspace"
import { defaultConfig } from "@/lib/config/schema"
import { decodeConfig } from "@/lib/config/url"

export function StudioFromSearch() {
  const params = useSearchParams()
  const raw = params.get("c")
  const initial = raw ? decodeConfig(raw) : defaultConfig()
  return <StudioWorkspace initial={initial} token={raw ?? "default"} />
}
