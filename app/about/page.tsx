import { getDict, pageMetadata } from "@/src/i18n";
import { AboutView } from "@/src/views/about";

export const metadata = pageMetadata("en", "/about", getDict("en").about.metaTitle);

export default function Page() {
  return <AboutView lang="en" />;
}
