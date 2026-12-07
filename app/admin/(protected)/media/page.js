import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import MediaUploadForm from "@/components/admin/MediaUploadForm";
import { deleteMediaFromLibrary } from "@/app/admin/media-actions";

export const metadata = { title: "Media Library — ROVOR Admin" };

function isVideo(item) {
  return /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(item.storage_path || item.external_url || "");
}

export default async function MediaLibrary({ searchParams }) {
  const query = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ data: media = [] }, { data: projects = [] }] = await Promise.all([
    supabase.from("project_media").select("id,project_id,storage_path,external_url,role,alt_en,alt_fa,created_at").order("created_at", { ascending: false }),
    supabase.from("projects").select("id,slug").order("created_at", { ascending: false }),
  ]);
  const projectMap = Object.fromEntries(projects.map((item) => [item.id, item]));
  const cards = await Promise.all(media.map(async (item) => {
    if (item.external_url) return { ...item, signedUrl: item.external_url, project: projectMap[item.project_id] };
    if (!item.storage_path) return { ...item, signedUrl: null, project: projectMap[item.project_id] };
    const { data } = await supabase.storage.from("rovor-project-media").createSignedUrl(item.storage_path, 3600);
    return { ...item, signedUrl: data?.signedUrl || null, project: projectMap[item.project_id] };
  }));

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">ASSETS / LIBRARY</p>
          <h1>Media library<span>.</span></h1>
          <p>Upload and organize project photography and motion studies.</p>
        </div>
        <Link className="admin-primary-link" href="/admin/projects">Manage projects <span>↗</span></Link>
      </div>

      {query?.deleted ? <p className="admin-alert">Media removed successfully.</p> : null}
      {query?.error ? <p className="admin-alert">The media item could not be removed. Please try again.</p> : null}

      <section className="admin-editor__section admin-media-upload-section">
        <h2>01 / Add new media</h2>
        {projects.length ? (
          <MediaUploadForm projects={projects} showProjectSelect />
        ) : (
          <div className="admin-empty"><p>Create a project before adding media.</p><Link href="/admin/projects/new">Create your first project ↗</Link></div>
        )}
      </section>

      <section className="admin-editor__section">
        <div className="admin-section__heading">
          <h2>02 / All media</h2>
          <span className="admin-media-count">{cards.length} FILES</span>
        </div>
        {cards.length ? (
          <div className="admin-media-grid">
            {cards.map((item) => {
              const video = isVideo(item);
              return (
                <article className="admin-media-card" key={item.id}>
                  {item.signedUrl ? (
                    video
                      ? <video src={item.signedUrl} controls playsInline preload="metadata" />
                      : <img src={item.signedUrl} alt={item.alt_en || item.storage_path || "ROVOR project media"} />
                  ) : <div className="admin-media-card__placeholder">Preview unavailable</div>}
                  <div className="admin-media-card__body">
                    <strong>{item.project?.slug || "Project"} / {item.role}</strong>
                    <p className="admin-media-card__meta">{video ? "VIDEO" : "IMAGE"} · {item.external_url ? "External media" : item.storage_path?.split("/").pop()}</p>
                    <div className="admin-media-card__actions">
                      <Link className="admin-media-open" href={item.project ? `/admin/projects/${item.project.id}` : "/admin/projects"}>Open project ↗</Link>
                      <form action={deleteMediaFromLibrary}>
                        <input type="hidden" name="media_id" value={item.id} />
                        <input type="hidden" name="project_id" value={item.project_id} />
                        <button className="admin-danger-link" type="submit">Delete</button>
                      </form>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="admin-empty"><p>Your media library is empty.</p><Link href="/admin/projects">Open projects ↗</Link></div>
        )}
      </section>
    </main>
  );
}
