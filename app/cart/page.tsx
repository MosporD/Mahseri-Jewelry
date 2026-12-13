import { getDict, pageMetadata } from "@/src/i18n";
import { CartView } from "@/src/views/cart";

export const metadata = { ...pageMetadata("en", "/cart", getDict("en").cart.metaTitle), robots: { index: false } };

export default function Page() {
  return <CartView lang="en" />;
}
