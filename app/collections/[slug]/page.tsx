import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CollectionGallery } from "@/components/collections/collection-gallery"
import { collections, getCollection } from "@/lib/collections"

export function generateStaticParams() {
  return collections.map((collection) => ({ slug: collection.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const collection = getCollection(slug)
  return { title: collection?.title ?? "Collection" }
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const collection = getCollection(slug)
  if (!collection) notFound()
  return (
    <Suspense>
      <CollectionGallery collection={collection} />
    </Suspense>
  )
}
