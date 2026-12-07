import { requireAdmin } from "@/lib/admin";
import { updateEnquiryStatus } from "@/app/admin/actions";

export const metadata = { title: "Project enquiries — ROVOR Admin" };

const statuses = ["new", "reviewing", "replied", "archived"];
const labels = { new: "New", reviewing: "Reviewing", replied: "Replied", archived: "Archived" };

export default async function ProjectEnquiries({ searchParams }) {
  const query = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: enquiries = [], error } = await supabase
    .from("project_enquiries")
    .select("id,created_at,name,email,organization,project_type,location,budget,language,timeline,brief,attachment_path,attachment_name,attachment_type,attachment_size,status")
    .order("created_at", { ascending: false });

  const cards = await Promise.all(enquiries.map(async (item) => {
    if (!item.attachment_path) return { ...item, attachmentUrl: null };
    const { data } = await supabase.storage.from("rovor-enquiries").createSignedUrl(item.attachment_path, 300);
    return { ...item, attachmentUrl: data?.signedUrl || null };
  }));

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">CLIENT RELATIONS / INBOX</p>
          <h1>Project enquiries<span>.</span></h1>
          <p>Private submissions received through the ROVOR website.</p>
        </div>
        <span className="admin-media-count">{enquiries.length} ENQUIRIES</span>
      </div>
      {query?.saved ? <p className="admin-alert">Enquiry status updated.</p> : null}
      {query?.error || error ? <p className="admin-alert">The request could not be completed. Please refresh and try again.</p> : null}
      {cards.length ? <div className="admin-enquiries">
        {cards.map((item) => <article className="admin-enquiry" key={item.id}>
          <div className="admin-enquiry__head">
            <div><p className="admin-kicker">{new Date(item.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p><h2>{item.name}</h2><a href={`mailto:${item.email}`}>{item.email} ↗</a></div>
            <span className={`admin-status admin-status--${item.status}`}>{labels[item.status] || item.status}</span>
          </div>
          <div className="admin-enquiry__facts">
            <div><span>PROJECT TYPE</span><strong>{item.project_type}</strong></div>
            <div><span>LOCATION</span><strong>{item.location}</strong></div>
            <div><span>ORGANIZATION</span><strong>{item.organization || "—"}</strong></div>
            <div><span>BUDGET</span><strong>{item.budget || "—"}</strong></div>
            <div><span>TIMELINE</span><strong>{item.timeline || "—"}</strong></div>
            <div><span>LANGUAGE</span><strong>{item.language}</strong></div>
          </div>
          <div className="admin-enquiry__brief"><span>PROJECT BRIEF</span><p>{item.brief}</p></div>
          {item.attachment_path ? <div className="admin-enquiry__attachment"><span>ATTACHMENT</span>{item.attachmentUrl ? <a href={item.attachmentUrl} target="_blank" rel="noreferrer">{item.attachment_name || "Download attachment"} ↗</a> : <small>Private file unavailable</small>}</div> : null}
          <form action={updateEnquiryStatus} className="admin-enquiry__status">
            <input type="hidden" name="enquiry_id" value={item.id}/>
            <label htmlFor={`status-${item.id}`}>STATUS</label>
            <select id={`status-${item.id}`} name="status" defaultValue={item.status}>{statuses.map((status)=><option value={status} key={status}>{labels[status]}</option>)}</select>
            <button type="submit">Update status ↗</button>
          </form>
        </article>)}
      </div> : <div className="admin-empty"><p>No project enquiries have been received yet.</p><a href="/contact">Open the public contact form ↗</a></div>}
    </main>
  );
}
