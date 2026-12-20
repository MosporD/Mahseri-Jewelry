import { getDict, pageMetadata } from "@/src/i18n";
import { ContactView } from "@/src/views/contact";

export const metadata = pageMetadata("ar", "/contact", getDict("ar").contact.metaTitle);

export default function Page() {
  return <ContactView lang="ar" />;
}
