import { getDict, pageMetadata } from "@/src/i18n";
import { ShopHubView } from "@/src/views/shop-hub";

export const metadata = pageMetadata("ar", "/shop", getDict("ar").nav.shop);

export default function Page() {
  return <ShopHubView lang="ar" />;
}
