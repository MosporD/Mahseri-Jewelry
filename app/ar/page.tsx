import { pageMetadata } from "@/src/i18n";
import { HomeView } from "@/src/views/home";

export const metadata = pageMetadata("ar", "/");

// Prices follow the live gold rate; there is no ISR cache on Cloudflare, so render per request.
export const dynamic = "force-dynamic";

export default function Page() {
  return <HomeView lang="ar" />;
}
