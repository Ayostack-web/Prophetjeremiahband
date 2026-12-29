import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { GalleryDirectory } from "@/components/gallery-directory";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/data";

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const parsedPage = Number.parseInt(rawPage ?? "1", 10);
  const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
  const content = await getSiteContent({ page, limit: 24 });
  const pageCount = Math.ceil(content.galleryPagination.total / content.galleryPagination.limit);

  return (
    <main>
      <SiteHeader announcements={content.announcements} />
      <section className="gallery-directory section page-container">
        <a className="members-back-link" href="/#gallery"><ArrowLeft size={16} /> Back to homepage</a>
        <p className="section-label"><span />A LIFE IN MOMENTS</p>
        <h1>Our gallery</h1>
        <p className="members-directory-intro">Photographs from the people, places and experiences that shape our story.</p>
        <GalleryDirectory items={content.gallery} />
        {pageCount > 1 && (
          <nav className="gallery-pagination" aria-label="Gallery pages">
            <Link href={`/gallery?page=${Math.max(1, page - 1)}`} className={`pagination-btn ${page <= 1 ? "pagination-btn-disabled" : ""}`} aria-disabled={page <= 1}>← Prev</Link>
            <span className="pagination-info">Page {page} of {pageCount}</span>
            <Link href={`/gallery?page=${Math.min(pageCount, page + 1)}`} className={`pagination-btn ${!content.galleryPagination.hasMore ? "pagination-btn-disabled" : ""}`} aria-disabled={!content.galleryPagination.hasMore}>Next →</Link>
          </nav>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
