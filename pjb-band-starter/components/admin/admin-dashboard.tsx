"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  Bell, CalendarDays, Image as ImageIcon, Inbox, LayoutDashboard,
  LogOut, Mail, Plus, Search, Settings, ShieldCheck, Trash2, Users, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AdminData } from "@/lib/admin-types";
import {
  deleteAlbum, deleteAnnouncement, deleteEvent, deleteGalleryItem, deleteMember,
  deleteMessage, deletePosition, deleteSubscriber, deleteTerm, saveAlbum,
  saveAnnouncement, saveEvent, saveGalleryItem, saveMember, savePosition,
  saveSettings, saveTerm, setMessageStatus, signOut, type ActionState,
} from "@/lib/actions";

type Section =
  | "Overview" | "Announcements" | "Events" | "Gallery" | "Digital archive"
  | "Leadership" | "Members" | "Messages" | "Newsletter" | "Settings";

const navigation: { label: Section; icon: LucideIcon; group: string }[] = [
  { label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
  { label: "Announcements", icon: Bell, group: "CONTENT" },
  { label: "Events", icon: CalendarDays, group: "CONTENT" },
  { label: "Gallery", icon: ImageIcon, group: "CONTENT" },
  { label: "Leadership", icon: ShieldCheck, group: "ORGANISATION" },
  { label: "Members", icon: Users, group: "ORGANISATION" },
  { label: "Messages", icon: Inbox, group: "COMMUNITY" },
  { label: "Newsletter", icon: Mail, group: "COMMUNITY" },
  { label: "Settings", icon: Settings, group: "SYSTEM" },
];

type FieldType = "text" | "textarea" | "number" | "date" | "datetime-local" | "url" | "select" | "checkbox" | "file";
type FieldConfig = {
  name: string;
  label: string;
  type?: FieldType;
  options?: { value: string; label: string }[];
  defaultValue?: string;
  full?: boolean;
  placeholder?: string;
  accept?: string;
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function Field({ config }: { config: FieldConfig }) {
  const { name, label, type = "text", options, defaultValue, full, placeholder, accept } = config;
  const common = { name, defaultValue, placeholder };
  const [preview, setPreview] = useState<string | null>(defaultValue ?? null);
  if (type === "checkbox") {
    return (
      <label className={full ? "full-field" : undefined}>
        {label}
        <input type="checkbox" name={name} defaultChecked={defaultValue === "true"} />
      </label>
    );
  }
  if (type === "select") {
    return (
      <label className={full ? "full-field" : undefined}>
        {label}
        <select name={name} defaultValue={defaultValue}>
          {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    );
  }
  if (type === "textarea") {
    return (
      <label className={full ? "full-field" : undefined}>
        {label}
        <textarea name={name} defaultValue={defaultValue} placeholder={placeholder} />
      </label>
    );
  }
  if (type === "file") {
    return (
      <label className={full ? "full-field" : undefined}>
        {label}
        <input
          type="file"
          name={name}
          accept={accept ?? "image/*"}
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            if (f) setPreview(URL.createObjectURL(f));
          }}
        />
        {preview && (
          <img
            src={preview}
            alt={label}
            className="admin-image-preview"
            style={{ maxWidth: "140px", maxHeight: "140px", marginTop: "8px", borderRadius: "6px", objectFit: "cover", display: "block" }}
          />
        )}
      </label>
    );
  }
  return (
    <label className={full ? "full-field" : undefined}>
      {label}
      <input type={type} {...common} />
    </label>
  );
}

function EntityForm({
  action, fields, hidden = {}, submitLabel = "Save", resetOnSuccess = true,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  fields: FieldConfig[];
  hidden?: Record<string, string>;
  submitLabel?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const refreshedRef = useRef(false);

  useEffect(() => {
    if (state.success && !refreshedRef.current) {
      if (resetOnSuccess) formRef.current?.reset();
      refreshedRef.current = true;
      router.refresh();
    }
    if (!state.success) {
      refreshedRef.current = false;
    }
  }, [state.success, resetOnSuccess, router]);

  return (
    <form ref={formRef} action={formAction} className="admin-form">
      {Object.entries(hidden).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      {fields.map((config) => <Field key={config.name} config={config} />)}
      <div className="admin-form-actions">
        {state.error && <p className="admin-form-error">{state.error}</p>}
        {state.success && <p className="admin-form-ok">Saved.</p>}
        <button type="submit" className="admin-primary-button" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function DeleteButton({ action, id, label = "Delete" }: { action: (fd: FormData) => Promise<void>; id: string; label?: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("Delete this item? This cannot be undone.")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="admin-delete-button" aria-label={label}><Trash2 size={13} /></button>
    </form>
  );
}

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

export function AdminDashboard({ data }: { data: AdminData }) {
  const [active, setActive] = useState<Section>("Overview");
  const [search, setSearch] = useState("");
  const [editingEvent, setEditingEvent] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [editingTerm, setEditingTerm] = useState<string | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<string | null>(null);

  const eventFields: FieldConfig[] = [
    { name: "title", label: "Event title", full: true, placeholder: "e.g. Annual Thanksgiving Service" },
    { name: "description", label: "Description", type: "textarea", full: true },
    { name: "location", label: "Location" },
    { name: "status", label: "Status", type: "select", options: statusOptions, defaultValue: "draft" },
    { name: "starts_at", label: "Starts at", type: "datetime-local" },
    { name: "ends_at", label: "Ends at", type: "datetime-local" },
    { name: "cover_image_url", label: "Cover image", type: "file", full: true, accept: "image/*" },
  ];

  const memberFields: FieldConfig[] = [
    { name: "full_name", label: "Full name", full: true },
    { name: "role", label: "Role / title" },
    { name: "sort_order", label: "Sort order", type: "number", defaultValue: "0" },
    { name: "biography", label: "Biography", type: "textarea", full: true },
    { name: "photo_url", label: "Photo", type: "file", full: true, accept: "image/*" },
    { name: "is_public", label: "Show on public site", type: "checkbox", defaultValue: "true", full: true },
  ];

  const positionOptions = data.positions.map((p) => ({ value: p.id, label: p.title }));
  const termFields: FieldConfig[] = [
    { name: "person_name", label: "Person name", full: true },
    { name: "position_id", label: "Position", type: "select", options: positionOptions },
    { name: "is_current", label: "Current office holder", type: "checkbox", defaultValue: "true" },
    { name: "start_year", label: "Start year", type: "number" },
    { name: "end_year", label: "End year", type: "number" },
    { name: "biography", label: "Biography", type: "textarea", full: true },
    { name: "quote", label: "Quote", full: true },
    { name: "photo_url", label: "Photo", type: "file", full: true, accept: "image/*" },
  ];

  const albumFields: FieldConfig[] = [
    { name: "title", label: "Album title", full: true },
    { name: "description", label: "Description", type: "textarea", full: true },
    { name: "event_date", label: "Event date", type: "date" },
    { name: "event_year", label: "Year", type: "number" },
    { name: "status", label: "Status", type: "select", options: statusOptions, defaultValue: "draft" },
  ];

  const galleryItemFields: FieldConfig[] = [
    { name: "album_id", label: "Album", type: "select", options: data.albums.map((a) => ({ value: a.id, label: a.title })) },
    { name: "sort_order", label: "Sort order", type: "number", defaultValue: "0" },
    { name: "image_url", label: "Image", type: "file", full: true, accept: "image/*" },
    { name: "alt_text", label: "Alt text", full: true },
    { name: "caption", label: "Caption", full: true },
  ];

  const announcementFields: FieldConfig[] = [
    { name: "title", label: "Announcement title", full: true },
    { name: "excerpt", label: "Excerpt", full: true },
    { name: "body", label: "Body", type: "textarea", full: true },
    { name: "image_url", label: "Image", type: "file", full: true, accept: "image/*" },
    { name: "status", label: "Status", type: "select", options: statusOptions, defaultValue: "draft" },
  ];

  const visibleAnnouncements = data.announcements.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link href="/" className="admin-brand">
          <Image src="/images/pjb-logo.png" alt="PJB logo" width={48} height={48} />
          <span><strong>PROPHET JEREMIAH BAND</strong><small>CONTENT MANAGEMENT</small></span>
        </Link>
        <div className="admin-top-actions">
          <span className="admin-user-chip">{data.profile.full_name || data.profile.role}</span>
          <Link className="admin-back-link" href="/"><LogOut size={14} /> View website</Link>
          <form action={signOut}><button type="submit" className="admin-back-link"><LogOut size={14} /> Sign out</button></form>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          {(["WORKSPACE", "CONTENT", "ORGANISATION", "SYSTEM"] as const).map((group) => (
            <div key={group}>
              <p className="admin-sidebar-label">{group}</p>
              {navigation.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.label} onClick={() => { setActive(item.label); setSearch(""); }} className={`admin-nav-item ${active === item.label ? "active" : ""}`}>
                    <Icon size={15} />{item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        <section className="admin-main">
          <div className="admin-breadcrumb">Workspace / {active}</div>
          <div className="admin-heading-row">
            <div><h1>{active === "Overview" ? `Welcome back, ${data.profile.full_name || "Administrator"}` : active}</h1><p>Manage the content shown across the Prophet Jeremiah Band website.</p></div>
          </div>

          {active === "Overview" && (
            <>
              <div className="admin-stats">
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Announcements</span><span className="admin-stat-icon"><Bell size={15} /></span></div><strong>{String(data.announcements.length).padStart(2, "0")}</strong><small>Total records</small></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Events</span><span className="admin-stat-icon"><CalendarDays size={15} /></span></div><strong>{String(data.events.length).padStart(2, "0")}</strong><small>Programmes & dates</small></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Gallery items</span><span className="admin-stat-icon"><ImageIcon size={15} /></span></div><strong>{String(data.galleryItems.length).padStart(2, "0")}</strong><small>Across {data.albums.length} albums</small></article>
                <article className="admin-stat-card"><div className="admin-stat-top"><span>Members</span><span className="admin-stat-icon"><Users size={15} /></span></div><strong>{String(data.members.length).padStart(2, "0")}</strong><small>Community directory</small></article>
              </div>
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Recent announcements</h2><span>{data.announcements.length} records</span></div>
                <div className="admin-search"><Search size={14} /><input aria-label="Search announcements" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search announcements…" /></div>
                <table className="admin-table"><thead><tr><th>TITLE</th><th>STATUS</th><th>UPDATED</th></tr></thead><tbody>
                  {visibleAnnouncements.map((a) => <tr key={a.id}><td>{a.title}</td><td><span className={`status-pill ${a.status !== "published" ? "status-draft" : ""}`}>{a.status}</span></td><td>{a.updated}</td></tr>)}
                  {visibleAnnouncements.length === 0 && <tr><td colSpan={3}>No matching announcements.</td></tr>}
                </tbody></table>
              </section>
            </>
          )}

          {active === "Events" && (
            <div className="admin-content-grid">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>All events</h2><span>{data.events.length} records</span></div>
                <table className="admin-table"><thead><tr><th>TITLE</th><th>STARTS</th><th>STATUS</th><th /></tr></thead><tbody>
                  {data.events.map((e) => (
                    <tr key={e.id}>
                      <td>{e.title}</td>
                      <td>{e.starts_at ? new Date(e.starts_at).toLocaleDateString("en-GB") : "—"}</td>
                      <td><span className={`status-pill ${e.status !== "published" ? "status-draft" : ""}`}>{e.status}</span></td>
                      <td><div className="admin-row-actions"><button className="admin-secondary-button" onClick={() => setEditingEvent(editingEvent === e.id ? null : e.id)}>Edit</button><DeleteButton action={deleteEvent} id={e.id} /></div></td>
                    </tr>
                  ))}
                  {data.events.length === 0 && <tr><td colSpan={4}>No events yet.</td></tr>}
                </tbody></table>
              </section>
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>{editingEvent ? "Edit event" : "New event"}</h2>{editingEvent && <button className="admin-secondary-button" onClick={() => setEditingEvent(null)}><X size={13} /></button>}</div>
                {editingEvent ? (
                  (() => {
                    const e = data.events.find((x) => x.id === editingEvent)!;
                    return (
                      <EntityForm
                        key={e.id}
                        action={saveEvent}
                        hidden={{ id: e.id }}
                        submitLabel="Update event"
                        resetOnSuccess={false}
                        fields={eventFields.map((f) => ({ ...f, defaultValue: f.name === "starts_at" ? toLocalInput(e.starts_at) : f.name === "ends_at" ? toLocalInput(e.ends_at) : (e as unknown as Record<string, string>)[f.name] ?? f.defaultValue }))}
                      />
                    );
                  })()
                ) : (
                  <EntityForm key="new-event" action={saveEvent} fields={eventFields} submitLabel="Create event" />
                )}
              </section>
            </div>
          )}

          {active === "Gallery" && (
            <div className="admin-stack">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Albums</h2><span>{data.albums.length} albums</span></div>
                <table className="admin-table"><thead><tr><th>TITLE</th><th>YEAR</th><th>STATUS</th><th /></tr></thead><tbody>
                  {data.albums.map((a) => (
                    <tr key={a.id}>
                      <td>{a.title}</td><td>{a.event_year ?? "—"}</td>
                      <td><span className={`status-pill ${a.status !== "published" ? "status-draft" : ""}`}>{a.status}</span></td>
                      <td><div className="admin-row-actions"><button className="admin-secondary-button" onClick={() => setEditingAlbum(editingAlbum === a.id ? null : a.id)}>Edit</button><DeleteButton action={deleteAlbum} id={a.id} /></div></td>
                    </tr>
                  ))}
                  {data.albums.length === 0 && <tr><td colSpan={4}>No albums yet.</td></tr>}
                </tbody></table>
                {(editingAlbum === "new" || data.albums.length === 0) && (
                  <div className="admin-inline-form">
                    <h3>New album</h3>
                    <EntityForm key="new-album" action={saveAlbum} fields={albumFields} submitLabel="Create album" />
                  </div>
                )}
                {editingAlbum && editingAlbum !== "new" && (
                  (() => {
                    const a = data.albums.find((x) => x.id === editingAlbum)!;
                    return (
                      <div className="admin-inline-form">
                        <h3>Edit album</h3>
                        <EntityForm key={a.id} action={saveAlbum} hidden={{ id: a.id }} submitLabel="Update album" resetOnSuccess={false} fields={albumFields.map((f) => ({ ...f, defaultValue: (a as unknown as Record<string, string>)[f.name] ?? f.defaultValue }))} />
                        <button className="admin-secondary-button" onClick={() => setEditingAlbum(null)}>Cancel</button>
                      </div>
                    );
                  })()
                )}
                {!editingAlbum && data.albums.length > 0 && <button className="admin-primary-button admin-inline-add" onClick={() => setEditingAlbum("new")}><Plus size={15} /> New album</button>}
              </section>

              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Gallery items</h2><span>{data.galleryItems.length} items</span></div>
                <table className="admin-table"><thead><tr><th>IMAGE</th><th>CAPTION</th><th>ALBUM</th><th /></tr></thead><tbody>
                  {data.galleryItems.map((g) => (
                    <tr key={g.id}>
                      <td><Image src={g.image_url} alt={g.alt_text} width={46} height={46} className="admin-thumb" /></td>
                      <td>{g.caption || g.alt_text || "—"}</td>
                      <td>{data.albums.find((a) => a.id === g.album_id)?.title ?? "—"}</td>
                      <td><DeleteButton action={deleteGalleryItem} id={g.id} /></td>
                    </tr>
                  ))}
                  {data.galleryItems.length === 0 && <tr><td colSpan={4}>No gallery items yet.</td></tr>}
                </tbody></table>
                <div className="admin-inline-form">
                  <h3>Add gallery item</h3>
                  {data.albums.length === 0 && <p className="admin-feedback">No albums yet — create one in the Albums section above, then select it here.</p>}
                  <EntityForm key="new-gallery-item" action={saveGalleryItem} fields={galleryItemFields} submitLabel="Add item" />
                </div>
              </section>
            </div>
          )}

          {active === "Leadership" && (
            <div className="admin-stack">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Positions</h2><span>{data.positions.length} positions</span></div>
                <table className="admin-table"><thead><tr><th>TITLE</th><th>ORDER</th><th /></tr></thead><tbody>
                  {data.positions.map((p) => (
                    <tr key={p.id}><td>{p.title}</td><td>{p.sort_order}</td><td><DeleteButton action={deletePosition} id={p.id} /></td></tr>
                  ))}
                  {data.positions.length === 0 && <tr><td colSpan={3}>No positions yet.</td></tr>}
                </tbody></table>
                <div className="admin-inline-form">
                  <h3>New position</h3>
                  <EntityForm key="new-position" action={savePosition} submitLabel="Add position" fields={[{ name: "title", label: "Title", full: true }, { name: "sort_order", label: "Sort order", type: "number", defaultValue: "0" }]} />
                </div>
              </section>

              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Leadership terms</h2><span>{data.terms.length} records</span></div>
                <table className="admin-table"><thead><tr><th>NAME</th><th>POSITION</th><th>CURRENT</th><th /></tr></thead><tbody>
                  {data.terms.map((t) => (
                    <tr key={t.id}>
                      <td>{t.person_name}</td>
                      <td>{data.positions.find((p) => p.id === t.position_id)?.title ?? "—"}</td>
                      <td>{t.is_current ? "Yes" : "No"}</td>
                      <td><div className="admin-row-actions"><button className="admin-secondary-button" onClick={() => setEditingTerm(editingTerm === t.id ? null : t.id)}>Edit</button><DeleteButton action={deleteTerm} id={t.id} /></div></td>
                    </tr>
                  ))}
                  {data.terms.length === 0 && <tr><td colSpan={4}>No terms yet.</td></tr>}
                </tbody></table>
                {editingTerm ? (
                  (() => {
                    const t = data.terms.find((x) => x.id === editingTerm)!;
                    return (
                      <div className="admin-inline-form">
                        <h3>Edit term</h3>
                        <EntityForm key={t.id} action={saveTerm} hidden={{ id: t.id }} submitLabel="Update term" resetOnSuccess={false}
                          fields={termFields.map((f) => ({ ...f, defaultValue: f.name === "is_current" ? String(t.is_current) : (t as unknown as Record<string, string>)[f.name] ?? f.defaultValue }))} />
                        <button className="admin-secondary-button" onClick={() => setEditingTerm(null)}>Cancel</button>
                      </div>
                    );
                  })()
                ) : (
                  data.positions.length > 0 && (
                    <div className="admin-inline-form">
                      <h3>New term</h3>
                      <EntityForm key="new-term" action={saveTerm} fields={termFields} submitLabel="Add term" />
                    </div>
                  )
                )}
              </section>
            </div>
          )}

          {active === "Members" && (
            <div className="admin-content-grid">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>All members</h2><span>{data.members.length} members</span></div>
                <table className="admin-table"><thead><tr><th>NAME</th><th>ROLE</th><th>PUBLIC</th><th /></tr></thead><tbody>
                  {data.members.map((m) => (
                    <tr key={m.id}>
                      <td>{m.full_name}</td><td>{m.role}</td><td>{m.is_public ? "Yes" : "No"}</td>
                      <td><div className="admin-row-actions"><button className="admin-secondary-button" onClick={() => setEditingMember(editingMember === m.id ? null : m.id)}>Edit</button><DeleteButton action={deleteMember} id={m.id} /></div></td>
                    </tr>
                  ))}
                  {data.members.length === 0 && <tr><td colSpan={4}>No members yet.</td></tr>}
                </tbody></table>
              </section>
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>{editingMember ? "Edit member" : "New member"}</h2>{editingMember && <button className="admin-secondary-button" onClick={() => setEditingMember(null)}><X size={13} /></button>}</div>
                {editingMember ? (
                  (() => {
                    const m = data.members.find((x) => x.id === editingMember)!;
                    return (
                      <EntityForm key={m.id} action={saveMember} hidden={{ id: m.id }} submitLabel="Update member" resetOnSuccess={false}
                        fields={memberFields.map((f) => ({ ...f, defaultValue: f.name === "is_public" ? String(m.is_public) : (m as unknown as Record<string, string>)[f.name] ?? f.defaultValue }))} />
                    );
                  })()
                ) : (
                  <EntityForm key="new-member" action={saveMember} fields={memberFields} submitLabel="Create member" />
                )}
              </section>
            </div>
          )}

          {active === "Messages" && (
            <div className="admin-content-grid">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>Contact messages</h2><span>{data.messages.length} messages</span></div>
                <table className="admin-table"><thead><tr><th>SENDER</th><th>SUBJECT</th><th>STATUS</th><th>RECEIVED</th><th /></tr></thead><tbody>
                  {data.messages.map((m) => (
                    <tr key={m.id}>
                      <td>{m.sender_name}</td>
                      <td>{m.subject}</td>
                      <td>
                        <select
                          defaultValue={m.status}
                          onChange={(e) => {
                            const fd = new FormData();
                            fd.set("id", m.id);
                            fd.set("status", e.target.value);
                            void setMessageStatus(fd);
                          }}
                        >
                          {["new", "read", "resolved"].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>{m.created_at}</td>
                      <td><DeleteButton action={deleteMessage} id={m.id} /></td>
                    </tr>
                  ))}
                  {data.messages.length === 0 && <tr><td colSpan={5}>No messages yet.</td></tr>}
                </tbody></table>
              </section>
            </div>
          )}

          {active === "Newsletter" && (
            <section className="admin-panel">
              <div className="admin-panel-header"><h2>Newsletter subscribers</h2><span>{data.subscribers.length} subscribers</span></div>
              <table className="admin-table"><thead><tr><th>EMAIL</th><th>SUBSCRIBED</th><th /></tr></thead><tbody>
                {data.subscribers.map((s) => (
                  <tr key={s.id}>
                    <td>{s.email}</td>
                    <td>{s.created_at}</td>
                    <td><DeleteButton action={deleteSubscriber} id={s.id} /></td>
                  </tr>
                ))}
                {data.subscribers.length === 0 && <tr><td colSpan={3}>No subscribers yet.</td></tr>}
              </tbody></table>
            </section>
          )}

          {active === "Settings" && (
            <section className="admin-panel">
              <div className="admin-panel-header"><h2>Site settings</h2><span>Configuration</span></div>
              <p className="admin-archive-note">Set the archive link visitors reach when they click “Explore our history”. Leave blank to hide the link.</p>
              <EntityForm key="settings" action={saveSettings} resetOnSuccess={false} submitLabel="Save archive link"
                fields={[{ name: "archive_drive_url", label: "Archive link", type: "url", full: true, placeholder: "https://…", defaultValue: data.archiveDriveUrl }]} />
              {data.archiveDriveUrl && <p className="admin-feedback">Current link: <a href={data.archiveDriveUrl} target="_blank" rel="noopener noreferrer">{data.archiveDriveUrl}</a></p>}
            </section>
          )}

          {active === "Announcements" && (
            <div className="admin-content-grid">
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>All announcements</h2><span>{data.announcements.length} records</span></div>
                <table className="admin-table"><thead><tr><th>TITLE</th><th>STATUS</th><th>UPDATED</th><th /></tr></thead><tbody>
                  {data.announcements.map((a) => (
                    <tr key={a.id}><td>{a.title}</td><td><span className={`status-pill ${a.status !== "published" ? "status-draft" : ""}`}>{a.status}</span></td><td>{a.updated}</td><td><DeleteButton action={deleteAnnouncement} id={a.id} /></td></tr>
                  ))}
                  {data.announcements.length === 0 && <tr><td colSpan={4}>No announcements yet.</td></tr>}
                </tbody></table>
              </section>
              <section className="admin-panel">
                <div className="admin-panel-header"><h2>New announcement</h2></div>
                <EntityForm key="new-announcement" action={saveAnnouncement} fields={announcementFields} submitLabel="Create announcement" />
              </section>
            </div>
          )}

          <p className="admin-footer-note">Prophet Jeremiah Band · Oracle of God · Signed in as {data.profile.role}</p>
        </section>
      </div>
    </main>
  );
}