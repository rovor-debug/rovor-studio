import Link from "next/link";
import { saveProject } from "@/app/admin/actions";

export const metadata = { title: "New Project — ROVOR Admin" };

export default async function NewProject({ searchParams }) {
  const params = await searchParams;
  return (
    <main className="admin-content admin-editor">
      <div className="admin-page-heading"><div><p className="admin-kicker">PROJECT EDITOR / NEW ENTRY</p><h1>New project<span>.</span></h1><p>Start with the project identity, then add English and Persian content.</p></div></div>
      {params?.error ? <p className="admin-alert">Please check the project slug and required translation fields, then try again.</p> : null}
      <form action={saveProject}>
        <ProjectFields />
        <div className="admin-editor__actions"><button className="admin-submit" type="submit">Create project ↗</button><Link href="/admin/projects">Cancel</Link></div>
      </form>
    </main>
  );
}

function ProjectFields() {
  return (
    <>
      <section className="admin-editor__section"><h2>01 / Project identity</h2><div className="admin-field-grid">
        <Field name="slug" label="URL slug *" placeholder="house-on-the-slope" required />
        <Field name="project_number" label="Project number" placeholder="01" />
        <Field name="project_type" label="Project category" placeholder="Residential / Concept study" />
        <Field name="year" label="Year / label" placeholder="2026 or Concept study" />
        <Field name="location" label="Location" placeholder="City, Country / Independent study" />
        <Field name="diagram_type" label="Diagram type" placeholder="slope / courtyard / material" />
        <Field name="display_order" label="Display order" type="number" defaultValue="0" />
        <div className="admin-field"><label htmlFor="status">Publication status</label><select name="status" id="status" defaultValue="draft"><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></div>
        <div className="admin-field admin-field--check"><input id="featured" name="featured" type="checkbox" /><label htmlFor="featured">Feature this project</label></div>
      </div></section>
      <TranslationFields locale="en" title="02 / English content" dir="ltr" />
      <TranslationFields locale="fa" title="03 / محتوای فارسی" dir="rtl" />
    </>
  );
}
function Field({name,label,placeholder,type="text",required=false,defaultValue}) {
  return <div className="admin-field"><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} placeholder={placeholder} required={required} defaultValue={defaultValue} /></div>;
}
function TranslationFields({locale,title,dir}) {
  return <section className="admin-editor__section" dir={dir}><h2>{title}</h2><div className="admin-field-grid">
    <Field name={locale+"_title"} label="Title *" required />
    <Field name={locale+"_type_label"} label="Type label" />
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_description"}>Short description</label><textarea id={locale+"_description"} name={locale+"_description"} /></div>
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_concept"}>Concept</label><textarea id={locale+"_concept"} name={locale+"_concept"} /></div>
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_design_intent"}>Design intent</label><textarea id={locale+"_design_intent"} name={locale+"_design_intent"} /></div>
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_spatial_strategy"}>Spatial strategy</label><textarea id={locale+"_spatial_strategy"} name={locale+"_spatial_strategy"} /></div>
    <Field name={locale+"_diagram_caption"} label="Diagram caption" />
    <Field name={locale+"_status_label"} label="Status label" />
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_materials"}>Materials (comma separated)</label><input id={locale+"_materials"} name={locale+"_materials"} /></div>
    <div className="admin-field admin-field--full"><label htmlFor={locale+"_design_moves"}>Design moves (JSON array: [number, title, description])</label><textarea id={locale+"_design_moves"} name={locale+"_design_moves"} defaultValue="[]" /></div>
  </div></section>;
}
