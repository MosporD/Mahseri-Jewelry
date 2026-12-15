import { getDict, pageMetadata } from "@/src/i18n";
import { GuideView } from "@/src/views/guide";

export const metadata = pageMetadata("en", "/guide", getDict("en").guide.metaTitle);

export default function Page() {
  return <GuideView lang="en" />;
}
