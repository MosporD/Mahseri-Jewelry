import { getDict, pageMetadata } from "@/src/i18n";
import { AboutView } from "@/src/views/about";

export const metadata = pageMetadata("ar", "/about", getDict("ar").about.metaTitle);

export default function Page() {
  return <AboutView lang="ar" />;
}
