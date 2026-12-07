import { Suspense } from "react"
import { StudioWorkspace } from "@/components/studio/studio-workspace"
import { defaultConfig } from "@/lib/config/schema"
import { decodeConfig } from "@/lib/config/url"

export const metadata = {
  title: "Studio",
  description: "Generate geometric artwork with live controls.",
}

export default function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string | string[] }>
}) {
  return (
    <Suspense fallback={<div className="min-h-[calc(100svh-3.5rem)] flex-1" />}>
      <StudioFromUrl searchParams={searchParams} />
    </Suspense>
  )
}

async function StudioFromUrl({
  searchParams,
}: {
  searchParams: Promise<{ c?: string | string[] }>
}) {
  const params = await searchParams
  const raw = Array.isArray(params.c) ? params.c[0] : params.c
  const initial = raw ? decodeConfig(raw) : defaultConfig()
  return <StudioWorkspace initial={initial} token={raw ?? "default"} />
}
