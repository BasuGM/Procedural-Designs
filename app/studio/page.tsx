import { Suspense } from "react"
import { StudioFromSearch } from "@/components/studio/studio-from-search"

export const metadata = {
  title: "Studio",
  description: "Generate geometric artwork with live controls.",
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100svh-3.5rem)] flex-1" />}>
      <StudioFromSearch />
    </Suspense>
  )
}
