import { Hero } from "@/components/hero";
import { MainSections } from "@/components/main-sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/data";

export default async function HomePage() {
  const content = await getSiteContent({ limit: 6 });

  return (
    <main>
      <SiteHeader announcements={content.announcements} />
      <Hero />
      <MainSections content={content} />
      <SiteFooter />
    </main>
  );
}
