import { CustomNameView, customNameMetadata } from "@/src/views/custom-name";

export const metadata = customNameMetadata("ar");
// Live gold price; no ISR cache on Cloudflare.
export const dynamic = "force-dynamic";

export default function Page() {
  return <CustomNameView lang="ar" />;
}
