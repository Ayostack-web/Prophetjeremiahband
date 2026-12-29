import { ArrowLeft } from "lucide-react";
import { Photo } from "@/components/shared";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/data";

export default async function MembersPage() {
  const content = await getSiteContent();

  return (
    <main>
      <SiteHeader announcements={content.announcements} />
      <section className="members-directory section page-container">
        <a className="members-back-link" href="/#members"><ArrowLeft size={16} /> Back to homepage</a>
        <p className="section-label"><span />THE PJB COMMUNITY</p>
        <h1>Our members</h1>
        <p className="members-directory-intro">Meet the people at the heart of Prophet Jeremiah Band.</p>
        {content.members.length > 0 ? (
          <div className="members-grid members-directory-grid">
            {content.members.map((member, index) => (
              <article className="member-card" key={member.id}>
                <div className="member-avatar">
                  {member.photo_url ? <Photo src={member.photo_url} label={member.full_name} /> : <span>{member.full_name.charAt(0)}</span>}
                </div>
                <div className="member-info"><span>{member.role}</span><h2>{member.full_name}</h2>{member.biography && <p>{member.biography}</p>}</div>
                <span className="member-index">{String(index + 1).padStart(2, "0")}</span>
              </article>
            ))}
          </div>
        ) : (
          <p className="members-directory-empty">Member profiles will appear here when they are published.</p>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
