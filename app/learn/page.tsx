import type { Metadata } from "next"
import { LearnDemos } from "@/components/learn/learn-demos"

export const metadata: Metadata = {
  title: "Learn",
  description: "Interactive demos of seeds, tiles, symmetry, noise, and collapse.",
}

export default function LearnPage() {
  return <LearnDemos />
}
