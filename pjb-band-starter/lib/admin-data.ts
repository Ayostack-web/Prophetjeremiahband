import { requireAdmin } from "./dal";
import type { AdminData } from "./admin-types";
import type { EventItem, GalleryAlbum } from "./types";

/** Load every row the admin dashboard needs (uses the authenticated admin client). */
export async function getAdminData(): Promise<AdminData> {
  const { supabase, profile } = await requireAdmin();

  const [events, albums, galleryItems, positions, terms, members, announcements, settings, messages, subscribers] = await Promise.all([
    supabase.from("events").select("*").order("starts_at", { ascending: false }),
    supabase.from("gallery_albums").select("*").order("created_at", { ascending: false }),
    supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }),
    supabase.from("leadership_positions").select("*").order("sort_order", { ascending: true }),
    supabase.from("leadership_terms").select("*").order("created_at", { ascending: false }),
    supabase.from("members").select("*").order("sort_order", { ascending: true }),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }),
    supabase.from("site_settings").select("value").eq("key", "archive_drive_url").maybeSingle(),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
    supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
  ]);

  return {
    profile,
    events: (events.data ?? []) as EventItem[],
    albums: (albums.data ?? []) as GalleryAlbum[],
    galleryItems: galleryItems.data ?? [],
    positions: positions.data ?? [],
    terms: terms.data ?? [],
    members: members.data ?? [],
    announcements: (announcements.data ?? []).map((a) => ({
      id: a.id as string,
      title: a.title as string,
      excerpt: (a.excerpt as string) ?? "",
      image_url: (a.image_url as string) ?? null,
      status: a.status as string,
      updated: new Date(a.updated_at as string).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    })),
    messages: (messages.data ?? []).map((m) => ({
      id: m.id as string,
      sender_name: m.sender_name as string,
      sender_email: m.sender_email as string,
      subject: (m.subject as string) ?? "",
      message: m.message as string,
      status: m.status as string,
      created_at: new Date(m.created_at as string).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    })),
    subscribers: (subscribers.data ?? []).map((s) => ({
      id: s.id as string,
      email: s.email as string,
      created_at: new Date(s.created_at as string).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    })),
    archiveDriveUrl: (settings.data?.value as string) ?? "",
  };
}