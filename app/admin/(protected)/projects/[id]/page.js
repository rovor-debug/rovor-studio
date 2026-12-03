import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { saveProject, uploadProjectMedia, deleteProjectMedia } from "@/app/admin/actions";

export const metadata = { title: "Edit Project — ROVOR Admin" };

export default async function EditProject({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ data: project }, { data: translations = [] }, { data: media = [] }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("project_translations").select("*").eq("project_id", id),
    supabase.from("project_media").select("*").eq("project_id", id).order("sort_order", { ascending: true }),
  ]);
  if (!project) notFound();
  const signedMedia = await Promise.all(media.map(async (item) => {
    if (item.external_url) return { ...item, signedUrl: item.external_url };
    if (!item.storage_path) return { ...item, signedUrl: null };
    const { data } = await supabase.storage.from("rovor-project-media").createSignedUrl(item.storage_path, 3600);
    return { ...item, signedUrl: data?.signedUrl || null };
  }));
  const en = translations.find((item) => item.locale === "en") || {};
  const fa = translations.find((item) => item.locale === "fa") || {};
  const messages = {
    slug: "The URL slug can contain lowercase letters, numbers, and hyphens only.",
    save: "The project could not be saved. Check that the slug is unique and try again.",
    translation: "Both English and Persian titles are required.",
    moves: "Design moves must be valid JSON arrays.",
    file: "Choose an image file to upload.",
    filetype: "Images must be JPG, PNG, WebP, or AVIF and no larger than 25 MB.",
    upload: "The file upload failed. Please try again.",
    media: "The media record could not be saved.",
    delete: "The image could not be deleted. Its record has been kept.",
  };
  return (
    <main className="admin-content admin-editor">
      <div className="admin-page-heading"><div><p className="admin-kicker">PROJECT EDITOR / {project.project_number || "ENTRY"}</p><h1>Edit project<span>.</span></h1><p>/{project.slug} · Updated {new Date(project.updated_at).toLocaleDateString("en-GB")}</p></div><Link className="admin-primary-link" href="/admin/projects">All projects <span>↗</span></Link></div>
      {query?.error && messages[query.error] ? <p className="admin-alert">{messages[query.error]}</p> : null}
      {query?.uploaded ? <p className="admin-alert">Media uploaded successfully.</p> : null}
      {query?.deleted ? <p className="admin-alert">Media removed.</p> : null}
      <form action={saveProject}>
        <input type="hidden" name="id" value={project.id} />
        <section className="admin-editor__section"><h2>01 / Project identity</h2><div className="admin-field-grid">
          <Field name="slug" label="URL slug *" defaultValue={project.slug} required />
          <Field name="project_number" label="Project number" defaultValue={project.project_number || ""} />
          <Field name="project_type" label="Project category" defaultValue={project.project_type || ""} />
          <Field name="year" label="Year / label" defaultValue={project.year_label || project.year || ""} />
          <Field name="location" label="Location" defaultValue={project.location || ""} />
          <Field name="diagram_type" label="Diagram type" defaultValue={project.diagram_type || ""} />
          <Field name="display_order" label="Display order" type="number" defaultValue={String(project.display_order ?? 0)} />
          <div className="admin-field"><label htmlFor="status">Publication status</label><select name="status" id="status" defaultValue={project.status}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></div>
          <div className="admin-field admin-field--check"><input id="featured" name="featured" type="checkbox" defaultChecked={project.featured} /><label htmlFor="featured">Feature this project</label></div>
        </div></section>
        <TranslationFields locale="en" title="02 / English content" dir="ltr" data={en} />
        <TranslationFields locale="fa" title="03 / محتوای فارسی" dir="rtl" data={fa} />
        <div className="admin-editor__actions"><button className="admin-submit" type="submit">Save changes ↗</button><Link href="/admin/projects">Cancel</Link></div>
      </form>
      <section className="admin-editor__section"><h2>04 / Project media</h2>
        <form action={uploadProjectMedia} className="admin-field-grid" encType="multipart/form-data">
          <input type="hidden" name="project_id" value={project.id} />
          <div className="admin-field"><label htmlFor="media_file">Image file (max 25 MB)</label><input id="media_file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required /></div>
          <div className="admin-field"><label htmlFor="media_role">Media role</label><select id="media_role" name="role" defaultValue="gallery"><option value="cover">Cover</option><option value="gallery">Gallery</option><option value="diagram">Diagram</option><option value="attachment">Attachment</option></select></div>
          <Field name="alt_en" label="English alt text" />
          <Field name="alt_fa" label="متن جایگزین فارسی" />
          <div className="admin-field admin-field--full"><button className="admin-submit" type="submit">Upload image ↗</button></div>
        </form>
        {signedMedia.length ? <div className="admin-media-grid" style={{marginTop:24}}>{signedMedia.map((item)=><article className="admin-media-card" key={item.id}>{item.signedUrl ? <img src={item.signedUrl} alt={item.alt_en || project.slug} /> : <div className="admin-media-card__placeholder">Preview unavailable</div>}<div className="admin-media-card__body"><strong>{item.role}</strong><p className="admin-media-card__meta">{item.external_url ? "External image" : item.storage_path?.split("/").pop()}</p><form action={deleteProjectMedia}><input type="hidden" name="media_id" value={item.id}/><input type="hidden" name="project_id" value={project.id}/><button className="admin-danger-link" type="submit">Delete image</button></form></div></article>)}</div> : <div className="admin-empty" style={{marginTop:20}}><p>No images have been uploaded for this project.</p></div>}
      </section>
    </main>
  );
}

function Field({name,label,placeholder,type="text",required=false,defaultValue}) {
  return <div className="admin-field"><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} placeholder={placeholder} required={required} defaultValue={defaultValue} /></div>;
}
function TranslationFields({locale,title,dir,data}) {
  return <section className="admin-editor__section" dir={dir}><h2>{title}</h2><div className="admin-field-grid">
    <Field name={locale+"_title"} label="Title *" required defaultValue={data.title || ""}/>
    <Field name={locale+"_type_label"} label="Type label" defaultValue={data.type_label || ""}/>
    <TextField name={locale+"_description"} label="Short description" value={data.description}/>
    <TextField name={locale+"_concept"} label="Concept" value={data.concept}/>
    <TextField name={locale+"_design_intent"} label="Design intent" value={data.design_intent}/>
    <TextField name={locale+"_spatial_strategy"} label="Spatial strategy" value={data.spatial_strategy}/>
    <Field name={locale+"_diagram_caption"} label="Diagram caption" defaultValue={data.diagram_caption || ""}/>
    <Field name={locale+"_status_label"} label="Status label" defaultValue={data.status_label || ""}/>
    <Field name={locale+"_materials"} label="Materials (comma separated)" defaultValue={(data.materials || []).join(", ")}/>
    <TextField name={locale+"_design_moves"} label="Design moves (JSON array: [number, title, description])" value={JSON.stringify(data.design_moves || [], null, 2)}/>
  </div></section>;
}
function TextField({name,label,value}) {
  return <div className="admin-field admin-field--full"><label htmlFor={name}>{label}</label><textarea id={name} name={name} defaultValue={value || ""}/></div>;
}
