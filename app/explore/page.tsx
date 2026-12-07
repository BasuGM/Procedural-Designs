import { Suspense } from "react"
import type { Metadata } from "next"
import { ExploreGallery } from "@/components/explore/explore-gallery"

export const metadata: Metadata = {
  title: "Explore",
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreGallery />
    </Suspense>
  )
}
