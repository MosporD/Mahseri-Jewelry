import { CollectionView, collectionMetadata, type CollectionQuery } from "@/src/views/collection";

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  return collectionMetadata("ar", collection);
}

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<CollectionQuery>;
}) {
  const [{ collection }, query] = await Promise.all([params, searchParams]);
  return <CollectionView lang="ar" collection={collection} query={query} />;
}
