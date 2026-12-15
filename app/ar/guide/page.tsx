import { getDict, pageMetadata } from "@/src/i18n";
import { GuideView } from "@/src/views/guide";

export const metadata = pageMetadata("ar", "/guide", getDict("ar").guide.metaTitle);

export default function Page() {
  return <GuideView lang="ar" />;
}
