import { ArrowLeft, Clock3, MapPin } from "lucide-react";
import { Photo, photos } from "@/components/shared";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/data";

function eventDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? { day: "--", month: "TBC", full: "Date to be confirmed", time: "Time to be confirmed" }
    : {
        day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
        month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
        full: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
        time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      };
}

export default async function EventsPage() {
  const content = await getSiteContent();

  return (
    <main>
      <SiteHeader announcements={content.announcements} />
      <section className="events-directory section page-container">
        <a className="members-back-link" href="/#events"><ArrowLeft size={16} /> Back to homepage</a>
        <p className="section-label"><span />MARK YOUR CALENDAR</p>
        <h1>Upcoming events</h1>
        <p className="members-directory-intro">Gather with the Band at our upcoming programmes and celebrations.</p>
        {content.events.length > 0 ? (
          <div className="events-directory-grid">
            {content.events.map((event) => {
              const date = eventDate(event.starts_at);
              return (
                <article className="event-card" key={event.id}>
                  <div className="event-image-wrap">
                    <Photo src={event.cover_image_url || photos.eventOne} className="event-image" label={event.cover_image_url ? event.title : `Temporary event image for ${event.title}`} />
                    <span className="event-date"><strong>{date.day}</strong><small>{date.month}</small></span>
                  </div>
                  <div className="event-card-copy">
                    <span className="event-type">BAND PROGRAMME</span>
                    <h2>{event.title}</h2>
                    {event.description && <p className="event-directory-description">{event.description}</p>}
                    <div className="event-directory-meta"><span><Clock3 size={14} />{date.full} · {date.time}</span>{event.location && <span><MapPin size={14} />{event.location}</span>}</div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="members-directory-empty">New programmes will appear here when they are announced.</p>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
