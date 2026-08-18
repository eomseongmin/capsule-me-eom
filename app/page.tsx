import { HomePage } from "@/components/home-page";
import { createPageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata = createPageMetadata({
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function Home() {
  return <HomePage />;
}
