import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Projects — ROVOR Admin" };

export default async function AdminProjects() {
  const { supabase } = await requireAdmin();
  const { data: projects = [] } = await supabase.from("projects").select("id,slug,status,featured,updated_at,project_translations(locale,title)").order("display_order", { ascending: true }).order("updated_at", { ascending: false });
  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><p className="admin-kicker">CONTENT / PROJECT INDEX</p><h1>Projects<span>.</span></h1><p>Create, edit, publish, and organize your bilingual project archive.</p></div><Link className="admin-primary-link" href="/admin/projects/new">New project <span>＋</span></Link></div>
      <div className="admin-toolbar"><p>{projects.length} projects in the workspace</p><span className="admin-kicker">ENGLISH + فارسی</span></div>
      {projects.length ? <div className="admin-table"><div className="admin-table__head"><span>PROJECT</span><span>STATUS</span><span>UPDATED</span><span></span></div>{projects.map((project)=>{const en=project.project_translations?.find((t)=>t.locale==="en");return <Link className="admin-table__row" href={`/admin/projects/${project.id}`} key={project.id}><strong>{en?.title || project.slug}{project.featured ? " ★" : ""}</strong><span className={`admin-status admin-status--${project.status}`}>{project.status}</span><span>{new Date(project.updated_at).toLocaleDateString("en-GB")}</span><b>↗</b></Link>})}</div> : <div className="admin-empty"><p>No projects yet. Create your first project to begin.</p><Link href="/admin/projects/new">Create a project ↗</Link></div>}
    </main>
  );
}
