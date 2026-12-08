import type { AdminProfile } from "./dal";
import type { EventItem, GalleryAlbum } from "./types";

export type AdminTerm = {
  id: string;
  person_name: string;
  position_id: string;
  biography: string;
  quote: string;
  photo_url: string | null;
  start_year: number | null;
  end_year: number | null;
  is_current: boolean;
};

export type AdminPosition = { id: string; title: string; sort_order: number };

export type AdminMember = {
  id: string;
  full_name: string;
  role: string;
  biography: string;
  photo_url: string | null;
  is_public: boolean;
  sort_order: number;
};

export type AdminGalleryItem = {
  id: string;
  album_id: string;
  image_url: string;
  alt_text: string;
  caption: string;
  sort_order: number;
};

export type AdminAnnouncement = {
  id: string;
  title: string;
  excerpt: string;
  image_url: string | null;
  status: string;
  updated: string;
};

export type AdminMessage = {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

export type AdminSubscriber = {
  id: string;
  email: string;
  created_at: string;
};

export type AdminData = {
  profile: AdminProfile;
  events: EventItem[];
  albums: GalleryAlbum[];
  galleryItems: AdminGalleryItem[];
  positions: AdminPosition[];
  terms: AdminTerm[];
  members: AdminMember[];
  announcements: AdminAnnouncement[];
  messages: AdminMessage[];
  subscribers: AdminSubscriber[];
  archiveDriveUrl: string;
};