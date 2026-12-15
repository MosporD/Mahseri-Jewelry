import { getDict, pageMetadata } from "@/src/i18n";
import { WishlistView } from "@/src/views/wishlist";

export const metadata = { ...pageMetadata("en", "/wishlist", getDict("en").wishlist.title), robots: { index: false } };
// Live gold prices; no ISR cache on Cloudflare.
export const dynamic = "force-dynamic";

export default function Page() {
  return <WishlistView lang="en" />;
}
