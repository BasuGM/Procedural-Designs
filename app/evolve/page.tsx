import { Suspense } from "react"
import type { Metadata } from "next"
import { EvolveTree } from "@/components/evolve/evolve-tree"
import { defaultConfig } from "@/lib/config/schema"
import { decodeConfig } from "@/lib/config/url"

export const metadata: Metadata = {
  title: "Evolve",
  description: "Branch a piece through nine deterministic mutations.",
}

export default function EvolvePage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string | string[] }>
}) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex-1" />}>
      <EvolveFromUrl searchParams={searchParams} />
    </Suspense>
  )
}

async function EvolveFromUrl({
  searchParams,
}: {
  searchParams: Promise<{ c?: string | string[] }>
}) {
  const params = await searchParams
  const raw = Array.isArray(params.c) ? params.c[0] : params.c
  const initial = raw ? decodeConfig(raw) : defaultConfig()
  return <EvolveTree initial={initial} />
}
