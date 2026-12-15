import { getDict, pageMetadata } from "@/src/i18n";
import { CartView } from "@/src/views/cart";

export const metadata = { ...pageMetadata("ar", "/cart", getDict("ar").cart.metaTitle), robots: { index: false } };

// Prices follow the live gold rate; there is no ISR cache on Cloudflare, so render per request.
export const dynamic = "force-dynamic";

export default function Page() {
  return <CartView lang="ar" />;
}
