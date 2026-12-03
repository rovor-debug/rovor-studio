import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Overview — ROVOR Admin" };

export default async function AdminOverview() {
  const { supabase, admin } = await requireAdmin();
  const { data: projects = [] } = await supabase.from("projects").select("id,slug,status,updated_at,project_translations(locale,title)").order("updated_at", { ascending: false });
  const published = projects.filter((item) => item.status === "published").length;
  const drafts = projects.filter((item) => item.status === "draft").length;
  const archived = projects.filter((item) => item.status === "archived").length;

  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><p className="admin-kicker">STUDIO CONTROL / OVERVIEW</p><h1>Good to see you<span>.</span></h1><p>Manage your projects, translations, and visual assets in one place.</p></div><Link className="admin-primary-link" href="/admin/projects/new">New project <span>＋</span></Link></div>
      <section className="admin-stats">
        <article><span>ALL PROJECTS</span><strong>{projects.length.toString().padStart(2,"0")}</strong><small>In your workspace</small></article>
        <article><span>PUBLISHED</span><strong>{published.toString().padStart(2,"0")}</strong><small>Visible status</small></article>
        <article><span>DRAFTS</span><strong>{drafts.toString().padStart(2,"0")}</strong><small>Work in progress</small></article>
        <article><span>ARCHIVED</span><strong>{archived.toString().padStart(2,"0")}</strong><small>Stored safely</small></article>
      </section>
      <section className="admin-section">
        <div className="admin-section__heading"><div><p className="admin-kicker">CONTENT / 01</p><h2>Recent projects</h2></div><Link href="/admin/projects">View all projects ↗</Link></div>
        {projects.length ? <div className="admin-table"><div className="admin-table__head"><span>PROJECT</span><span>STATUS</span><span>UPDATED</span><span></span></div>{projects.slice(0,6).map((project) => {const en=project.project_translations?.find((t)=>t.locale==="en");return <Link className="admin-table__row" href={`/admin/projects/${project.id}`} key={project.id}><strong>{en?.title || project.slug}</strong><span className={`admin-status admin-status--${project.status}`}>{project.status}</span><span>{new Date(project.updated_at).toLocaleDateString("en-GB")}</span><b>↗</b></Link>})}</div> : <div className="admin-empty"><p>Your workspace is ready for its first project.</p><Link href="/admin/projects/new">Create the first project ↗</Link></div>}
      </section>
      <p className="admin-welcome">SIGNED IN AS <strong>{admin.email}</strong></p>
    </main>
  );
}
