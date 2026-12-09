"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { requireAdmin } from "./dal";

export type ActionState = { error?: string; success?: boolean };

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function num(formData: FormData, key: string): number | null {
  const raw = str(formData, key);
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function bool(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin");
}

function fail(error: string): ActionState {
  return { error };
}

/* ----------------------------- Image upload ----------------------------- */

async function uploadToGallery(file: File, folder: string): Promise<string> {
  const supabase = await createClient();
  const safeName = file.name.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9._-]/g, "_");
  const fullPath = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from("pjb-gallery").upload(fullPath, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("pjb-gallery").getPublicUrl(fullPath);
  return data.publicUrl;
}

function fileField(formData: FormData, key: string): File | null {
  const value = formData.get(key);
  return value instanceof File ? value : null;
}

/* ----------------------------- Authentication ----------------------------- */

export async function signIn(_state: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "").trim();

  if (!email || !password) return fail("Enter your email and password.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail("Invalid email or password.");

  refresh();
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  refresh();
  redirect("/admin/login");
}

/* -------------------------------- Events -------------------------------- */

export async function saveEvent(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  const startsAt = str(formData, "starts_at");
  if (!title || !startsAt) return fail("Title and start date are required.");

  const supabase = await createClient();
  const coverImageFile = fileField(formData, "cover_image_url");
  let coverImageUrl: string | null = null;
  if (coverImageFile) {
    coverImageUrl = await uploadToGallery(coverImageFile, "events");
  } else if (id) {
    const { data: existing } = await supabase.from("events").select("cover_image_url").eq("id", id).single();
    coverImageUrl = (existing as { cover_image_url: string | null } | null)?.cover_image_url ?? null;
  }

  const payload = {
    title,
    description: str(formData, "description"),
    location: str(formData, "location"),
    starts_at: startsAt,
    ends_at: str(formData, "ends_at") || null,
    cover_image_url: coverImageUrl,
    status: str(formData, "status") || "draft",
  };

  const { error } = id
    ? await supabase.from("events").update(payload).eq("id", id)
    : await supabase.from("events").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteEvent(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("events").delete().eq("id", id);
  }
  refresh();
}

/* ------------------------------ Gallery albums ----------------------------- */

export async function saveAlbum(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return fail("Album title is required.");

  const supabase = await createClient();
  const payload = {
    title,
    description: str(formData, "description"),
    event_date: str(formData, "event_date") || null,
    event_year: num(formData, "event_year"),
    status: str(formData, "status") || "draft",
  };

  const { error } = id
    ? await supabase.from("gallery_albums").update(payload).eq("id", id)
    : await supabase.from("gallery_albums").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteAlbum(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("gallery_albums").delete().eq("id", id);
  }
  refresh();
}

export async function saveGalleryItem(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const albumId = str(formData, "album_id");
  const imageFile = fileField(formData, "image_url");
  if (!albumId || !imageFile) return fail("Album and image are required.");

  const supabase = await createClient();
  const imageUrl = await uploadToGallery(imageFile, "gallery");
  const { error } = await supabase.from("gallery_items").insert({
    album_id: albumId,
    image_url: imageUrl,
    alt_text: str(formData, "alt_text"),
    caption: str(formData, "caption"),
    sort_order: num(formData, "sort_order") ?? 0,
  });
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteGalleryItem(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("gallery_items").delete().eq("id", id);
  }
  refresh();
}

/* ------------------------------- Leadership ------------------------------- */

export async function savePosition(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return fail("Position title is required.");

  const supabase = await createClient();
  const payload = { title, sort_order: num(formData, "sort_order") ?? 0 };
  const { error } = id
    ? await supabase.from("leadership_positions").update(payload).eq("id", id)
    : await supabase.from("leadership_positions").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deletePosition(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("leadership_positions").delete().eq("id", id);
  }
  refresh();
}

export async function saveTerm(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const personName = str(formData, "person_name");
  const positionId = str(formData, "position_id");
  if (!personName || !positionId) return fail("Name and position are required.");

  const supabase = await createClient();
  const photoFile = fileField(formData, "photo_url");
  let photoUrl: string | null = null;
  if (photoFile) {
    photoUrl = await uploadToGallery(photoFile, "leadership");
  } else if (id) {
    const { data: existing } = await supabase.from("leadership_terms").select("photo_url").eq("id", id).single();
    photoUrl = (existing as { photo_url: string | null } | null)?.photo_url ?? null;
  }

  const payload = {
    person_name: personName,
    position_id: positionId,
    biography: str(formData, "biography"),
    quote: str(formData, "quote"),
    photo_url: photoUrl,
    start_year: num(formData, "start_year"),
    end_year: num(formData, "end_year"),
    is_current: bool(formData, "is_current"),
  };

  const { error } = id
    ? await supabase.from("leadership_terms").update(payload).eq("id", id)
    : await supabase.from("leadership_terms").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteTerm(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("leadership_terms").delete().eq("id", id);
  }
  refresh();
}

/* -------------------------------- Members -------------------------------- */

export async function saveMember(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const fullName = str(formData, "full_name");
  if (!fullName) return fail("Member name is required.");

  const supabase = await createClient();
  const photoFile = fileField(formData, "photo_url");
  let photoUrl: string | null = null;
  if (photoFile) {
    photoUrl = await uploadToGallery(photoFile, "members");
  } else if (id) {
    const { data: existing } = await supabase.from("members").select("photo_url").eq("id", id).single();
    photoUrl = (existing as { photo_url: string | null } | null)?.photo_url ?? null;
  }

  const payload = {
    full_name: fullName,
    role: str(formData, "role") || "Member",
    biography: str(formData, "biography"),
    photo_url: photoUrl,
    is_public: bool(formData, "is_public"),
    sort_order: num(formData, "sort_order") ?? 0,
  };

  const { error } = id
    ? await supabase.from("members").update(payload).eq("id", id)
    : await supabase.from("members").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteMember(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("members").delete().eq("id", id);
  }
  refresh();
}

/* ----------------------------- Site settings ----------------------------- */

export async function saveSettings(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const archiveDriveUrl = str(formData, "archive_drive_url");

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "archive_drive_url", value: archiveDriveUrl }, { onConflict: "key" });
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

/* ----------------------------- Announcements ----------------------------- */

export async function saveAnnouncement(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return fail("Announcement title is required.");

  const supabase = await createClient();
  const status = str(formData, "status") || "draft";
  const imageFile = fileField(formData, "image_url");
  let imageUrl: string | null = null;
  if (imageFile) {
    imageUrl = await uploadToGallery(imageFile, "announcements");
  } else if (id) {
    const { data: existing } = await supabase.from("announcements").select("image_url").eq("id", id).single();
    imageUrl = (existing as { image_url: string | null } | null)?.image_url ?? null;
  }

  const payload = {
    title,
    excerpt: str(formData, "excerpt"),
    body: str(formData, "body"),
    image_url: imageUrl,
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };

  const { error } = id
    ? await supabase.from("announcements").update(payload).eq("id", id)
    : await supabase.from("announcements").insert(payload);
  if (error) return fail(error.message);

  refresh();
  return { success: true };
}

export async function deleteAnnouncement(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("announcements").delete().eq("id", id);
  }
  refresh();
}

/* --------------------------- Public: contact form --------------------------- */

export async function submitContact(_state: ActionState, formData: FormData): Promise<ActionState> {
  const senderName = str(formData, "sender_name");
  const senderEmail = str(formData, "sender_email");
  const message = str(formData, "message");
  if (!senderName || !senderEmail || !message) return fail("Please fill in your name, email and message.");

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    sender_name: senderName,
    sender_email: senderEmail,
    subject: str(formData, "subject"),
    message,
  });
  if (error) return fail("Could not send your message. Please try again.");
  return { success: true };
}

/* ------------------------- Public: newsletter sign-up ------------------------ */

export async function subscribeNewsletter(_state: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  if (error) return fail("Could not subscribe. Please try again.");
  return { success: true };
}

/* --------------------------- Admin: contact inbox -------------------------- */

export async function setMessageStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (id && status) {
    const supabase = await createClient();
    await supabase.from("contact_messages").update({ status }).eq("id", id);
  }
  refresh();
}

export async function deleteMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("contact_messages").delete().eq("id", id);
  }
  refresh();
}

/* -------------------------- Admin: newsletter list ------------------------- */

export async function deleteSubscriber(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const supabase = await createClient();
    await supabase.from("newsletter_subscribers").delete().eq("id", id);
  }
  refresh();
}