import { getDict, pageMetadata } from "@/src/i18n";
import { CartView } from "@/src/views/cart";

export const metadata = { ...pageMetadata("ar", "/cart", getDict("ar").cart.metaTitle), robots: { index: false } };

export default function Page() {
  return <CartView lang="ar" />;
}
