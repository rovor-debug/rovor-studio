import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Project enquiries — ROVOR Admin" };

export default async function ProjectEnquiriesPage() {
  const { supabase } = await requireAdmin();
  const { data: enquiries = [], error } = await supabase
    .from("project_enquiries")
    .select("id,created_at,name,email,organization,project_type,location,budget,language,timeline,brief,attachment_path,attachment_name,attachment_type,attachment_size,status")
    .order("created_at", { ascending: false })
    .limit(100);

  const items = await Promise.all(enquiries.map(async (item) => {
    if (!item.attachment_path) return item;
    const { data } = await supabase.storage.from("rovor-enquiries").createSignedUrl(item.attachment_path, 300);
    return { ...item, attachmentUrl: data?.signedUrl || null };
  }));

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">INBOX / CLIENT RELATIONS</p>
          <h1>Project enquiries<span>.</span></h1>
          <p>Incoming project requests submitted through the ROVOR website.</p>
        </div>
        <Link className="admin-primary-link" href="/contact" target="_blank">View public form <span>↗</span></Link>
      </div>
      {error ? <p className="admin-alert">Enquiries could not be loaded. Please check the database permissions.</p> : null}
      <section className="admin-enquiries">
        <div className="admin-section__heading"><div><p className="admin-kicker">INCOMING / 01</p><h2>Latest submissions</h2></div><span className="admin-media-count">{items.length} REQUESTS</span></div>
        {items.length ? items.map((item) => (
          <article className="admin-enquiry-card" key={item.id}>
            <div className="admin-enquiry-card__top">
              <div><p className="admin-kicker">{new Date(item.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC</p><h3>{item.name}</h3><a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email} ↗</a></div>
              <span className={`admin-status admin-status--${item.status === "new" ? "draft" : "published"}`}>{item.status}</span>
            </div>
            <dl className="admin-enquiry-card__details">
              <div><dt>PROJECT TYPE</dt><dd>{item.project_type}</dd></div>
              <div><dt>LOCATION</dt><dd>{item.location}</dd></div>
              <div><dt>ORGANIZATION</dt><dd>{item.organization || "—"}</dd></div>
              <div><dt>BUDGET</dt><dd>{item.budget || "—"}</dd></div>
              <div><dt>TIMELINE</dt><dd>{item.timeline || "—"}</dd></div>
              <div><dt>LANGUAGE</dt><dd>{item.language}</dd></div>
            </dl>
            <p className="admin-enquiry-card__brief">{item.brief}</p>
            {item.attachment_name ? <p className="admin-enquiry-card__attachment">{item.attachmentUrl ? <a href={item.attachmentUrl} target="_blank" rel="noreferrer">Open attachment: {item.attachment_name} ↗</a> : `Attachment: ${item.attachment_name} (unavailable)`}</p> : null}
          </article>
        )) : <div className="admin-empty"><p>No project enquiries have been received yet.</p><Link href="/contact" target="_blank">Open the public contact page ↗</Link></div>}
      </section>
      <p className="admin-welcome">Showing the latest 100 submissions. Attachments are accessed through temporary private links.</p>
    </main>
  );
}
