"use client"

import { useSearchParams } from "next/navigation"
import { EvolveTree } from "@/components/evolve/evolve-tree"
import { defaultConfig } from "@/lib/config/schema"
import { decodeConfig } from "@/lib/config/url"

export function EvolveFromSearch() {
  const params = useSearchParams()
  const raw = params.get("c")
  const initial = raw ? decodeConfig(raw) : defaultConfig()
  return <EvolveTree initial={initial} />
}
