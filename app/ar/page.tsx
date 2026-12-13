import { pageMetadata } from "@/src/i18n";
import { HomeView } from "@/src/views/home";

export const metadata = pageMetadata("ar", "/");

export default function Page() {
  return <HomeView lang="ar" />;
}
