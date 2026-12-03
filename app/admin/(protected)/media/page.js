import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Media Library — ROVOR Admin" };

export default async function MediaLibrary() {
  const { supabase } = await requireAdmin();
  const { data: media = [] } = await supabase.from("project_media").select("id,project_id,storage_path,external_url,role,alt_en,created_at").order("created_at", { ascending: false });
  const projectIds = [...new Set(media.map((item) => item.project_id))];
  const { data: projects = [] } = projectIds.length ? await supabase.from("projects").select("id,slug").in("id", projectIds) : { data: [] };
  const projectMap = Object.fromEntries(projects.map((item) => [item.id, item]));
  const cards = await Promise.all(media.map(async (item) => {
    if (item.external_url) return { ...item, signedUrl: item.external_url, project: projectMap[item.project_id] };
    if (!item.storage_path) return { ...item, signedUrl: null, project: projectMap[item.project_id] };
    const { data } = await supabase.storage.from("rovor-project-media").createSignedUrl(item.storage_path, 3600);
    return { ...item, signedUrl: data?.signedUrl || null, project: projectMap[item.project_id] };
  }));
  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><p className="admin-kicker">ASSETS / LIBRARY</p><h1>Media library<span>.</span></h1><p>All uploaded project images, stored privately and served through temporary signed previews.</p></div><Link className="admin-primary-link" href="/admin/projects">Manage projects <span>↗</span></Link></div>
      {cards.length ? <div className="admin-media-grid">{cards.map((item)=><article className="admin-media-card" key={item.id}>{item.signedUrl ? <img src={item.signedUrl} alt={item.alt_en || item.storage_path} /> : <div className="admin-media-card__placeholder">Preview unavailable</div>}<div className="admin-media-card__body"><strong>{item.project?.slug || "Project"} / {item.role}</strong><p className="admin-media-card__meta">{item.external_url ? "External image" : item.storage_path?.split("/").pop()}</p><Link className="admin-media-open" href={item.project ? `/admin/projects/${item.project.id}` : "/admin/projects"}>Open project ↗</Link></div></article>)}</div> : <div className="admin-empty"><p>Your media library is empty.</p><Link href="/admin/projects">Open a project to upload images ↗</Link></div>}
    </main>
  );
}
