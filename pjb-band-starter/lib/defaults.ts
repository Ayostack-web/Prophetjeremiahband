import type { SiteContent } from "./types";

const img = {
  about: "/images/1784175169661.jpg",
  one: "/images/tribes_260.jpg",
  two: "/images/tribes_261.jpg",
};

/** Fallback content so the public site still renders before Supabase is seeded. */
export const defaultContent: SiteContent = {
  events: [
    {
      id: "sample-1",
      title: "Annual Thanksgiving Service",
      description:
        "A joyful gathering of praise and worship as we give thanks for the year and the journey so far.",
      location: "Band Hall",
      starts_at: "2026-12-14T10:00:00.000Z",
      ends_at: null,
      cover_image_url: img.one,
      status: "published",
    },
    {
      id: "sample-2",
      title: "End-of-year Celebration",
      description:
        "An afternoon of fellowship, music and reflection to close the year together as one community.",
      location: "Band Hall",
      starts_at: "2026-12-21T14:00:00.000Z",
      ends_at: null,
      cover_image_url: img.two,
      status: "published",
    },
    {
      id: "sample-3",
      title: "New Year Prayer Gathering",
      description:
        "We begin the new year committing our steps to God in a special morning of prayer and dedication.",
      location: "Band Hall",
      starts_at: "2027-01-05T08:00:00.000Z",
      ends_at: null,
      cover_image_url: img.about,
      status: "published",
    },
  ],
  gallery: [
    { id: "g1", album_id: "a1", image_url: img.about, alt_text: "Moments of praise", caption: "Moments of praise", category: "Worship" },
    { id: "g2", album_id: "a2", image_url: img.one, alt_text: "Together in purpose", caption: "Together in purpose", category: "Fellowship" },
    { id: "g3", album_id: "a3", image_url: img.two, alt_text: "The sound of celebration", caption: "The sound of celebration", category: "Events" },
    { id: "g4", album_id: "a2", image_url: img.about, alt_text: "A shared journey", caption: "A shared journey", category: "Fellowship" },
  ],
  leaders: [
    { id: "l1", position: "Captain", person_name: "Profile coming soon", biography: "Portrait and biography to be added.", quote: "", photo_url: null, start_year: null, end_year: null, is_current: true },
    { id: "l2", position: "Vice-Captain", person_name: "Profile coming soon", biography: "Portrait and biography to be added.", quote: "", photo_url: null, start_year: null, end_year: null, is_current: true },
    { id: "l3", position: "Secretary", person_name: "Profile coming soon", biography: "Portrait and biography to be added.", quote: "", photo_url: null, start_year: null, end_year: null, is_current: true },
    { id: "l4", position: "Patron", person_name: "Profile coming soon", biography: "Portrait and biography to be added.", quote: "", photo_url: null, start_year: null, end_year: null, is_current: true },
    { id: "l5", position: "Matron", person_name: "Profile coming soon", biography: "Portrait and biography to be added.", quote: "", photo_url: null, start_year: null, end_year: null, is_current: true },
  ],
  members: [],
  announcements: [],
  archiveDriveUrl: "",
  galleryPagination: { page: 1, limit: 24, total: 0, hasMore: false },
};