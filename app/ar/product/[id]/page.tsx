import { ProductView, productMetadata } from "@/src/views/product";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return productMetadata("ar", id);
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductView lang="ar" id={id} />;
}
