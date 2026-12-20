import { getDict, pageMetadata } from "@/src/i18n";
import { ContactView } from "@/src/views/contact";

export const metadata = pageMetadata("en", "/contact", getDict("en").contact.metaTitle);

export default function Page() {
  return <ContactView lang="en" />;
}
