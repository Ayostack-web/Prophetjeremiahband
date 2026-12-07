"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  ChevronRight,
  Clock3,
  Facebook,
  Instagram,
  Mail,
  Music2,
  Play,
  Quote,
  ShieldCheck,
  Sparkles,
  Youtube,
  X,
} from "lucide-react";
import { Photo, SectionLabel, SectionTitle, photos } from "./shared";
import { MotionReveal } from "./motion-reveal";
import { Card, CardContent } from "./ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import Link from "next/link";
import { submitContact, subscribeNewsletter, type ActionState } from "@/lib/actions";
import { useActionState } from "react";
import type { Announcement, EventItem, GalleryItem, SiteContent } from "@/lib/types";

function UsersMark() {
  return <span className="users-mark" aria-hidden="true"><i /><i /><i /></span>;
}

function eventDate(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "TBC" };
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
  };
}

function eventTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Time to be confirmed";
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function EventCard({ event }: { event: EventItem }) {
  const { day, month } = eventDate(event.starts_at);
  return (
    <Card className="event-carousel-card border-animated">
      <div className="event-image-wrap">
        <Photo
          src={event.cover_image_url || photos.eventOne}
          className="event-image"
          label={event.cover_image_url ? event.title : `Temporary event image for ${event.title}`}
        />
        <span className="event-date"><strong>{day}</strong><small>{month}</small></span>
      </div>
      <CardContent className="event-card-copy">
        <span className="event-type">{event.location || "Band Programme"}</span>
        <h3>{event.title}</h3>
        {event.description && <p className="event-description">{event.description}</p>}
        <div className="event-time"><Clock3 size={14} /> {eventTime(event.starts_at)}</div>
      </CardContent>
    </Card>
  );
}

function GalleryCard({ item, onOpen }: { item: GalleryItem; onOpen: (item: GalleryItem) => void }) {
  return (
    <button
      type="button"
      className="gallery-card"
      onClick={() => onOpen(item)}
      aria-label={`View ${item.caption || item.alt_text || "photo"}`}
    >
      <Photo src={item.image_url} className="gallery-photo" label={item.alt_text || item.caption} />
      <div className="gallery-card-overlay">
        <div><span>{item.category}</span><h3>{item.caption || item.alt_text || "Moment"}</h3></div>
        <ArrowUpRight size={20} />
      </div>
    </button>
  );
}

function announcementDate(iso: string | null): { day: string; month: string } {
  if (!iso) return { day: "--", month: "NOTE" };
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "NOTE" };
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
  };
}

function UpdatesSection({ announcements }: { announcements: Announcement[] }) {
  const hasUpdates = announcements.length > 0;
  const featured = announcements[0];
  const rest = announcements.slice(1, 4);

  return (
    <section className="updates-section section-soft">
      <div className="page-container">
        <div className="section-heading-row">
          <SectionTitle eyebrow="STAY CONNECTED" title="The latest from us" text="Announcements, updates and moments you should know about." />
          <a className="text-link heading-link" href="#contact">All updates <ArrowUpRight size={16} /></a>
        </div>
        <div className="updates-grid">
          <MotionReveal className="update-feature-wrap">
            {hasUpdates ? (
              <article className="update-feature premium-border">
                <div className="update-feature-image" style={{ backgroundImage: `url("${photos.eventOne}")` }}><span className="image-tag">FEATURED UPDATE</span></div>
                <div className="update-feature-copy">
                  <span className="meta-line">BAND ANNOUNCEMENT <i /> {announcementDate(featured.published_at).day} {announcementDate(featured.published_at).month}</span>
                  <h3>{featured.title}</h3>
                  <p>{featured.excerpt || featured.body.slice(0, 160)}</p>
                  <a href="#contact" className="text-link">Stay informed <ArrowUpRight size={16} /></a>
                </div>
              </article>
            ) : (
              <article className="update-feature premium-border">
                <div className="update-feature-image" style={{ backgroundImage: `url("${photos.eventOne}")` }}><span className="image-tag">FEATURED UPDATE</span></div>
                <div className="update-feature-copy"><span className="meta-line">BAND ANNOUNCEMENT <i /> 21 NOVEMBER 2026</span><h3>Stay close to the moments that bring us together.</h3><p>Important announcements and updates from the Band will be shared here. Check back for the latest information.</p><a href="#contact" className="text-link">Stay informed <ArrowUpRight size={16} /></a></div>
              </article>
            )}
          </MotionReveal>
          <MotionReveal className="update-list" delay={0.08}>
            {hasUpdates && rest.length > 0 ? rest.map((a) => (
              <article className="update-list-item" key={a.id}>
                <span className="update-date"><strong>{announcementDate(a.published_at).day}</strong><small>{announcementDate(a.published_at).month}</small></span>
                <div><span className="meta-line">UPDATE</span><h3>{a.title}</h3><p>{a.excerpt || a.body.slice(0, 120)}</p></div>
                <ArrowUpRight size={17} />
              </article>
            )) : hasUpdates ? (
              <article className="update-list-item"><span className="update-date"><strong>01</strong><small>NOTE</small></span><div><span className="meta-line">COMMUNITY</span><h3>A home for our shared memories</h3><p>Our digital archive will keep important records and milestones in one place.</p></div><ArrowUpRight size={17} /></article>
            ) : (
              <>
                <article className="update-list-item"><span className="update-date"><strong>01</strong><small>NOTE</small></span><div><span className="meta-line">COMMUNITY</span><h3>A home for our shared memories</h3><p>Our digital archive will keep important records and milestones in one place.</p></div><ArrowUpRight size={17} /></article>
                <article className="update-list-item"><span className="update-date"><strong>02</strong><small>NOTE</small></span><div><span className="meta-line">MEDIA</span><h3>Stories told through sound and image</h3><p>Explore recordings, photographs and videos from the Band&apos;s journey.</p></div><ArrowUpRight size={17} /></article>
                <article className="update-list-item"><span className="update-date"><strong>03</strong><small>NOTE</small></span><div><span className="meta-line">HERITAGE</span><h3>Honouring those who came before</h3><p>Past leadership and memorable seasons will have a lasting place here.</p></div><ArrowUpRight size={17} /></article>
              </>
            )}
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}

function NewsletterForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(subscribeNewsletter, {});
  return (
    <form className="newsletter-form" action={action}>
      <label htmlFor="newsletter-email">Your email address</label>
      <div className="newsletter-input-wrap">
        <input id="newsletter-email" type="email" name="email" placeholder="name@example.com" required />
        <button type="submit" aria-label="Subscribe" disabled={pending}><ArrowUpRight size={20} /></button>
      </div>
      <small className={state.error ? "newsletter-error" : undefined}>
        {state.error || (state.success ? "You're subscribed. Welcome to the community!" : "Newsletter subscriptions will be enabled when email delivery is connected.")}
      </small>
    </form>
  );
}

function ContactForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(submitContact, {});
  if (state.success) {
    return <div className="contact-form-success"><ShieldCheck size={22} /><p>Thank you — your message has been sent to the Band.</p></div>;
  }
  return (
    <form className="contact-form" action={action}>
      <div className="contact-form-row">
        <label>Your name<input type="text" name="sender_name" placeholder="Full name" required /></label>
        <label>Email address<input type="email" name="sender_email" placeholder="you@example.com" required /></label>
      </div>
      <label>Subject<input type="text" name="subject" placeholder="What is this about?" /></label>
      <label>Message<textarea name="message" placeholder="Write your message…" rows={4} required /></label>
      {state.error && <p className="contact-form-error">{state.error}</p>}
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? "Sending…" : "Send message"} <ArrowUpRight size={16} /></button>
    </form>
  );
}

export function MainSections({ content, galleryPage = 1, galleryPagination }: { content: SiteContent; galleryPage?: number; galleryPagination?: SiteContent["galleryPagination"] }) {
  const [galleryFilter, setGalleryFilter] = useState("All");
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);

  const galleryCategories = useMemo(() => {
    const set = new Set(content.gallery.map((item) => item.category));
    return ["All", ...Array.from(set)];
  }, [content.gallery]);

  const filteredGallery = useMemo(
    () => (galleryFilter === "All" ? content.gallery : content.gallery.filter((item) => item.category === galleryFilter)),
    [content.gallery, galleryFilter],
  );

  useEffect(() => {
    if (!selectedGalleryItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedGalleryItem(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedGalleryItem]);

  const archiveHref = content.archiveDriveUrl || "#contact";

  return (
    <>
      <section className="intro-strip">
        <div className="page-container intro-grid">
          <div><span className="intro-number">01</span><span>Our story</span></div>
          <div><span className="intro-number">02</span><span>Our people</span></div>
          <div><span className="intro-number">03</span><span>Our moments</span></div>
          <div><span className="intro-number">04</span><span>Our future</span></div>
        </div>
      </section>

      <section className="section about-section page-container" id="about">
        <div className="about-visual">
          <Photo src={photos.about} className="about-photo" label="Temporary music performance image; replace with a Prophet Jeremiah Band photograph" />
          <div className="about-photo-caption"><span className="caption-mark">PJB</span><span>ORACLE OF GOD<br /><small>OUR JOURNEY CONTINUES</small></span></div>
          <div className="about-floating-mark"><Music2 size={34} strokeWidth={1.4} /></div>
        </div>
        <div className="about-copy">
          <SectionLabel>WHO WE ARE</SectionLabel>
          <h2>More than music.<br /><em>A shared purpose.</em></h2>
          <p className="lead-copy">Prophet Jeremiah Band is a community with a story worth preserving and a future worth building.</p>
          <p className="body-copy">This space is where our identity, values, people and milestones come together. As we grow, we remain connected to the people and moments that have shaped our journey.</p>
          <a className="text-link" href="#archive">Explore our history <ArrowUpRight size={17} /></a>
          <div className="about-quote"><Quote size={22} /><p>“Oracle of God”</p><span>THE BAND&apos;S IDENTITY</span></div>
        </div>
      </section>

      <section className="section events-section page-container" id="events">
        <div className="section-heading-row">
          <SectionTitle eyebrow="MARK YOUR CALENDAR" title="Gather. Celebrate. Grow." text="Keep up with upcoming programmes and important Band dates." />
          <a className="button button-outline" href="#contact">View event details <ArrowUpRight size={16} /></a>
        </div>
        <MotionReveal>
          <div className="events-carousel-wrap">
            <Carousel>
              <CarouselContent>
                {content.events.map((event) => (
                  <CarouselItem key={event.id}><EventCard event={event} /></CarouselItem>
                ))}
              </CarouselContent>
              <div className="carousel-controls">
                <CarouselPrevious />
                <CarouselDots />
                <CarouselNext />
              </div>
            </Carousel>
          </div>
        </MotionReveal>
        <p className="demo-note"><span /> Sample dates and event titles are placeholders until confirmed programmes are added from the admin dashboard.</p>
      </section>

      <section className="leadership-section section-dark" id="leadership">
        <div className="page-container">
          <div className="section-heading-row">
            <SectionTitle eyebrow="THE PEOPLE WHO SERVE" title="Leadership & legacy" text="Recognising those entrusted with guiding and serving the Band." light />
            <a className="button button-dark-outline" href="#contact">Meet the leadership <ArrowUpRight size={16} /></a>
          </div>
          <MotionReveal className="leadership-grid" delay={0.08}>
            {content.leaders.map((leader, index) => (
              <article className="leader-card" key={leader.id}>
                <div className={`leader-avatar leader-avatar-${(index % 5) + 1}`}>
                  {leader.photo_url ? <Photo src={leader.photo_url} className="leader-photo" label={leader.person_name} /> : <span>{leader.person_name.charAt(0)}</span>}
                  <div className="avatar-corner" />
                </div>
                <div className="leader-info"><span>{leader.position}</span><h3>{leader.person_name}</h3><p>{leader.biography}</p>{leader.quote && <p className="leader-quote">“{leader.quote}”</p>}</div>
                <ArrowUpRight className="leader-arrow" size={17} />
              </article>
            ))}
          </MotionReveal>
          <div className="leadership-bottom"><span>HONOURING THE PAST. SERVING THE PRESENT. PREPARING THE FUTURE.</span><a href="#archive">Explore past leadership <ArrowRight size={15} /></a></div>
        </div>
      </section>

      <section className="members-section section-soft" id="members">
        <div className="page-container members-inner">
          <div className="members-visual">
            <Photo src={photos.galleryTwo} className="members-photo" label="Temporary group photograph; replace with an approved Prophet Jeremiah Band members photograph" />
            <div className="members-count-mark"><UsersMark /><span>OUR PEOPLE</span></div>
          </div>
          <div className="members-copy">
            <SectionLabel>THE PJB COMMUNITY</SectionLabel>
            <h2>One community.<br /><em>Many stories.</em></h2>
            <p>Our members are at the heart of the Band. This section introduces the community and, where members have given permission, a directory of profiles and contributions.</p>
            <div className="member-points"><div><strong>01</strong><span>Member profiles and introductions</span></div><div><strong>02</strong><span>Shared moments and contributions</span></div><div><strong>03</strong><span>Member information and updates</span></div></div>
            <a className="text-link" href="#contact">Connect with the Band <ArrowUpRight size={17} /></a>
            <p className="members-privacy-note">Public member details are only displayed with appropriate consent.</p>
          </div>
        </div>
        {content.members.length > 0 && (
          <div className="page-container members-grid">
            {content.members.map((member, index) => (
              <article className="member-card" key={member.id}>
                <div className="member-avatar">
                  {member.photo_url ? <Photo src={member.photo_url} label={member.full_name} /> : <span>{member.full_name.charAt(0)}</span>}
                </div>
                <div className="member-info"><span>{member.role}</span><h3>{member.full_name}</h3>{member.biography && <p>{member.biography}</p>}</div>
                <span className="member-index">{String(index + 1).padStart(2, "0")}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section archive-section page-container" id="archive">
        <div className="archive-copy">
          <SectionLabel>OUR DIGITAL HERITAGE</SectionLabel>
          <h2>Every chapter<br />deserves <em>to be kept.</em></h2>
          <p>From reports and anniversary records to photographs from years gone by, the archive preserves the stories that make the Band what it is.</p>
          <a className="button button-primary" href={archiveHref} target={content.archiveDriveUrl ? "_blank" : undefined} rel={content.archiveDriveUrl ? "noopener noreferrer" : undefined}>Explore the archive <ArrowUpRight size={16} /></a>
          <div className="archive-stats"><div><strong>01</strong><span>Reports & records</span></div><div><strong>02</strong><span>Anniversary history</span></div><div><strong>03</strong><span>Past leadership</span></div></div>
        </div>
        <div className="archive-visual">
          <Photo src={photos.galleryFour} className="archive-photo archive-photo-back" label="Temporary archival event photograph" />
          <Photo src={photos.galleryTwo} className="archive-photo archive-photo-front" label="Temporary archival community photograph" />
          <div className="archive-stamp"><span>THE</span><strong>PJB</strong><span>ARCHIVE</span><i>✳</i></div>
        </div>
      </section>

      <section className="library-section" id="library">
        <div className="page-container library-inner">
          <div className="library-visual"><Photo src={photos.library} className="library-photo" label="Temporary audio recording studio image; replace with Band media" /><div className="library-play"><Play size={22} fill="currentColor" /></div><span className="library-photo-label">LISTEN · WATCH · LEARN</span></div>
          <div className="library-copy"><SectionLabel light>THE E-LIBRARY</SectionLabel><h2>Keep the message<br /><em>within reach.</em></h2><p>A growing collection of sermons, audio recordings, service videos and other resources from the Band&apos;s programmes.</p><div className="library-resource-list"><div><AudioLines size={20} /><span><strong>Audio messages</strong><small>Listen again, wherever you are</small></span><ChevronRight size={17} /></div><div><Play size={20} /><span><strong>Video recordings</strong><small>Revisit services and programmes</small></span><ChevronRight size={17} /></div><div><Sparkles size={20} /><span><strong>Featured resources</strong><small>Selected content from the Band</small></span><ChevronRight size={17} /></div></div><a className="button button-cyan" href="#contact">Explore the E-Library <ArrowUpRight size={16} /></a></div>
        </div>
      </section>

      <section className="section gallery-section page-container" id="gallery">
        <div className="section-heading-row">
          <SectionTitle eyebrow="A LIFE IN MOMENTS" title="The gallery" text="A visual collection of the people, places and experiences that shape our story." />
          <a className="text-link heading-link" href="#contact">View all photographs <ArrowUpRight size={16} /></a>
        </div>
        <div className="gallery-filters" role="group" aria-label="Filter gallery images">
          {galleryCategories.map((filter) => <button key={filter} className={galleryFilter === filter ? "filter-active" : ""} onClick={() => setGalleryFilter(filter)}>{filter}</button>)}
        </div>
        <MotionReveal className="gallery-grid" delay={0.05}>
          {filteredGallery.map((item, index) => (
            <div key={item.id} className={index === 0 ? "gallery-tall" : index === 3 ? "gallery-wide" : ""}>
              <GalleryCard item={item} onOpen={setSelectedGalleryItem} />
            </div>
          ))}
        </MotionReveal>
        {selectedGalleryItem && (
          <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={selectedGalleryItem.caption || selectedGalleryItem.alt_text} onClick={() => setSelectedGalleryItem(null)}>
            <button type="button" className="gallery-lightbox-close" aria-label="Close gallery" onClick={() => setSelectedGalleryItem(null)}><X size={22} /></button>
            <div className="gallery-lightbox-content" onClick={(event) => event.stopPropagation()}>
              <Photo src={selectedGalleryItem.image_url} className="gallery-lightbox-photo" label={selectedGalleryItem.alt_text || selectedGalleryItem.caption} />
              <div><span>{selectedGalleryItem.category}</span><h3>{selectedGalleryItem.caption || selectedGalleryItem.alt_text}</h3></div>
            </div>
          </div>
        )}
        {galleryPagination && galleryPagination.total > 0 && (
          <div className="gallery-pagination">
            <Link
              href={`/?page=${galleryPage - 1}`}
              className={`pagination-btn ${galleryPage <= 1 ? "pagination-btn-disabled" : ""}`}
              aria-disabled={galleryPage <= 1}
            >
              ← Prev
            </Link>
            <span className="pagination-info">
              Page {galleryPage} of {Math.ceil(galleryPagination.total / galleryPagination.limit)}
            </span>
            <Link
              href={`/?page=${galleryPage + 1}`}
              className={`pagination-btn ${!galleryPagination.hasMore ? "pagination-btn-disabled" : ""}`}
              aria-disabled={!galleryPagination.hasMore}
            >
              Next →
            </Link>
          </div>
        )}
      </section>

      <section className="newsletter-section">
        <div className="newsletter-pattern" />
        <div className="page-container newsletter-inner"><div><SectionLabel light>KEEP IN THE LOOP</SectionLabel><h2>Good things are<br /><em>worth sharing.</em></h2><p>Get important updates, upcoming programmes and new stories from the Band.</p></div><NewsletterForm /></div>
      </section>

      <section className="contact-section section page-container" id="contact">
        <div className="contact-copy"><SectionLabel>LET&apos;S CONNECT</SectionLabel><h2>Be part of<br /><em>the journey.</em></h2><p>Have a question, a memory to share, or material for the archive? Reach out to the Band.</p><ContactForm /></div>
        <div className="contact-details"><div className="contact-detail"><span className="contact-icon"><Mail size={19} /></span><div><small>OFFICIAL EMAIL</small><strong>Official email to be confirmed</strong><span>Update this with the Band&apos;s Gmail address.</span></div></div><div className="contact-detail"><span className="contact-icon"><ShieldCheck size={19} /></span><div><small>OFFICIAL CHANNELS</small><strong>Stay connected</strong><span>Verified social media links will appear here.</span></div></div><div className="social-links"><a href="#contact" aria-label="Instagram"><Instagram size={18} /></a><a href="#contact" aria-label="Facebook"><Facebook size={18} /></a><a href="#contact" aria-label="YouTube"><Youtube size={18} /></a></div></div>
      </section>
    </>
  );
}