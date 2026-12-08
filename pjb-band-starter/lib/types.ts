export type EventItem = {
  id: string;
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  cover_image_url: string | null;
  status: string;
};

export type GalleryItem = {
  id: string;
  album_id: string;
  image_url: string;
  alt_text: string;
  caption: string;
  category: string;
};

export type Leader = {
  id: string;
  position: string;
  person_name: string;
  biography: string;
  quote: string;
  photo_url: string | null;
  start_year: number | null;
  end_year: number | null;
  is_current: boolean;
};

export type Member = {
  id: string;
  full_name: string;
  role: string;
  biography: string;
  photo_url: string | null;
};

export type GalleryAlbum = {
  id: string;
  title: string;
  description: string;
  event_date: string | null;
  event_year: number | null;
  status: string;
};

export type Announcement = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string | null;
  published_at: string | null;
};

export type SiteContent = {
  events: EventItem[];
  gallery: GalleryItem[];
  leaders: Leader[];
  members: Member[];
  announcements: Announcement[];
  archiveDriveUrl: string;
  galleryPagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
};