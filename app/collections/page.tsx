import type { Metadata } from "next"
import { CollectionIndex } from "@/components/collections/collection-index"

export const metadata: Metadata = {
  title: "Collections",
}

export default function CollectionsPage() {
  return <CollectionIndex />
}
