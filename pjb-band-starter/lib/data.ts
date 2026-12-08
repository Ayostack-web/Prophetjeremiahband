import { createClient } from "./supabase/server";
import { defaultContent } from "./defaults";
import type { Announcement, EventItem, GalleryItem, Leader, Member, SiteContent } from "./types";

/**
 * Load the published content shown on the public site.
 * Falls back to placeholder content when Supabase is not configured or unreachable,
 * so the marketing site always renders.
 */
export async function getSiteContent({ page = 1, limit = 24 }: { page?: number; limit?: number } = {}): Promise<SiteContent> {
  try {
    const supabase = await createClient();

    const [eventsRes, albumsRes, positionsRes, termsRes, membersRes, settingsRes, announcementsRes] = await Promise.all([
      supabase.from("events").select("*").eq("status", "published").order("starts_at", { ascending: true }),
      supabase.from("gallery_albums").select("*").eq("status", "published").order("event_date", { ascending: false }),
      supabase.from("leadership_positions").select("*").order("sort_order", { ascending: true }),
      supabase.from("leadership_terms").select("*").eq("is_current", true),
      supabase.from("members").select("*").eq("is_public", true).order("sort_order", { ascending: true }),
      supabase.from("site_settings").select("value").eq("key", "archive_drive_url").maybeSingle(),
      supabase.from("announcements").select("*").eq("status", "published").order("published_at", { ascending: false }),
    ]);

    const albums = albumsRes.data ?? [];
    const albumIds = albums.map((a) => a.id);
    let items: GalleryItem[] = [];
    let galleryTotal = 0;
    if (albumIds.length > 0) {
      const countResult = await supabase
        .from("gallery_items")
        .select("*", { count: "exact", head: true })
        .in("album_id", albumIds);
      galleryTotal = countResult.count ?? 0;

      const offset = (page - 1) * limit;
      const { data: itemRows } = await supabase
        .from("gallery_items")
        .select("*")
        .in("album_id", albumIds)
        .order("sort_order", { ascending: true })
        .range(offset, offset + limit - 1);
      const albumTitle = new Map(albums.map((a) => [a.id as string, a.title as string]));
      items = (itemRows ?? []).map((row) => ({
        id: row.id as string,
        album_id: row.album_id as string,
        image_url: row.image_url as string,
        alt_text: (row.alt_text as string) ?? "",
        caption: (row.caption as string) ?? "",
        category: albumTitle.get(row.album_id as string) ?? "General",
      }));
    }

    const positions = positionsRes.data ?? [];
    const terms = termsRes.data ?? [];
    const leaders: Leader[] = positions.map((pos) => {
      const term = terms.find((t) => t.position_id === pos.id);
      return {
        id: (term?.id as string) ?? (pos.id as string),
        position: pos.title as string,
        person_name: (term?.person_name as string) ?? "Profile coming soon",
        biography: (term?.biography as string) ?? "Portrait and biography to be added.",
        quote: (term?.quote as string) ?? "",
        photo_url: (term?.photo_url as string) ?? null,
        start_year: (term?.start_year as number) ?? null,
        end_year: (term?.end_year as number) ?? null,
        is_current: true,
      };
    });

    const members: Member[] = (membersRes.data ?? []).map((m) => ({
      id: m.id as string,
      full_name: m.full_name as string,
      role: (m.role as string) ?? "Member",
      biography: (m.biography as string) ?? "",
      photo_url: (m.photo_url as string) ?? null,
    }));

    const events: EventItem[] = (eventsRes.data ?? []).map((e) => ({
      id: e.id as string,
      title: e.title as string,
      description: (e.description as string) ?? "",
      location: (e.location as string) ?? "",
      starts_at: e.starts_at as string,
      ends_at: (e.ends_at as string) ?? null,
      cover_image_url: (e.cover_image_url as string) ?? null,
      status: e.status as string,
    }));

    const announcements: Announcement[] = (announcementsRes.data ?? []).map((a) => ({
      id: a.id as string,
      title: a.title as string,
      excerpt: (a.excerpt as string) ?? "",
      body: (a.body as string) ?? "",
      image_url: (a.image_url as string) ?? null,
      published_at: (a.published_at as string) ?? null,
    }));

    return {
      events: events.length > 0 ? events : defaultContent.events,
      gallery: items.length > 0 ? items : defaultContent.gallery,
      leaders: leaders.length > 0 ? leaders : defaultContent.leaders,
      members,
      announcements,
      archiveDriveUrl: (settingsRes.data?.value as string) ?? "",
      galleryPagination: {
        page,
        limit,
        total: galleryTotal,
        hasMore: (page - 1) * limit + items.length < galleryTotal,
      },
    };
  } catch {
    return {
      ...defaultContent,
      galleryPagination: { page, limit, total: 0, hasMore: false },
    };
  }
}