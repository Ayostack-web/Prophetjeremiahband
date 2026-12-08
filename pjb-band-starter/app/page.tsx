import { Hero } from "@/components/hero";
import { MainSections } from "@/components/main-sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/data";

export default async function HomePage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const content = await getSiteContent({ page, limit: 24 });

  return (
    <main>
      <SiteHeader announcements={content.announcements} />
      <Hero />
      <MainSections content={content} galleryPage={page} galleryPagination={content.galleryPagination} />
      <SiteFooter />
    </main>
  );
}