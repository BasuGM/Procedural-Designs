import { Suspense } from "react"
import type { Metadata } from "next"
import { EvolveFromSearch } from "@/components/evolve/evolve-from-search"

export const metadata: Metadata = {
  title: "Evolve",
  description: "Branch a piece through nine deterministic mutations.",
}

export default function EvolvePage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex-1" />}>
      <EvolveFromSearch />
    </Suspense>
  )
}
