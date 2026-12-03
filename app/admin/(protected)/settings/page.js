import { requireAdmin } from "@/lib/admin";
export const metadata = { title: "Settings — ROVOR Admin" };

export default async function AdminSettings() {
  const { admin } = await requireAdmin();
  return <main className="admin-content"><div className="admin-page-heading"><div><p className="admin-kicker">WORKSPACE / OWNER SETTINGS</p><h1>Settings<span>.</span></h1><p>Private account and content-management configuration.</p></div></div>
    <section className="admin-editor__section"><h2>01 / Owner account</h2><div className="admin-field-grid">
      <div className="admin-field"><label>Approved account</label><input value={admin.email || ""} readOnly /></div>
      <div className="admin-field"><label>Access level</label><input value="ROVOR Owner / Administrator" readOnly /></div>
      <div className="admin-field"><label>Authentication</label><input value="Supabase Auth / Email + Password" readOnly /></div>
      <div className="admin-field"><label>Public registration</label><input value="Disabled — allow-list only" readOnly /></div>
    </div></section>
    <section className="admin-editor__section"><h2>02 / Media storage</h2><p style={{fontSize:12,lineHeight:1.8,color:"#85877e",maxWidth:650}}>Project images are stored in the private ROVOR media bucket. Admin previews use temporary signed URLs; uploads are limited to JPEG, PNG, WebP, and AVIF files up to 25 MB.</p></section>
    <section className="admin-editor__section"><h2>03 / Public website</h2><p style={{fontSize:12,lineHeight:1.8,color:"#85877e",maxWidth:650}}>The public website is still using its existing project source. Database publishing is not connected yet, so changes made here will not alter the live portfolio until the migration is reviewed and enabled.</p></section>
  </main>;
}
