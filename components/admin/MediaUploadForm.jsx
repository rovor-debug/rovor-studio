"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { createMediaUploadTicket, finalizeMediaUpload } from "@/app/admin/media-actions";

const BUCKET = "rovor-project-media";
const ACCEPTED = "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime";

export default function MediaUploadForm({ projects = [], defaultProjectId = "", showProjectSelect = false }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [kind, setKind] = useState("image");

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    const projectId = String(data.get("project_id") || "");
    if (!(file instanceof File) || !file.size) {
      setMessage("ابتدا یک فایل انتخاب کن.");
      return;
    }
    if (!projectId) {
      setMessage("ابتدا پروژه را انتخاب کن.");
      return;
    }

    setBusy(true);
    setMessage("در حال آماده‌سازی آپلود امن…");
    try {
      const role = file.type.startsWith("video/") ? "gallery" : String(data.get("role") || "gallery");
      const ticket = await createMediaUploadTicket({
        projectId,
        mimeType: file.type,
        fileSize: file.size,
        role,
      });
      if (!ticket?.ok) throw new Error(ticket?.error || "ساخت لینک آپلود ناموفق بود.");

      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      );
      setMessage("در حال بارگذاری فایل… لطفاً این صفحه را نبند.");
      const { error: uploadError } = await supabase.storage.from(BUCKET).uploadToSignedUrl(
        ticket.path,
        ticket.token,
        file,
        { contentType: file.type, cacheControl: "3600" }
      );
      if (uploadError) throw new Error(uploadError.message || "آپلود فایل ناموفق بود.");

      setMessage("فایل بارگذاری شد؛ در حال ثبت در کتابخانه…");
      const saved = await finalizeMediaUpload({
        projectId,
        path: ticket.path,
        role: ticket.role,
        altEn: data.get("alt_en"),
        altFa: data.get("alt_fa"),
      });
      if (!saved?.ok) throw new Error(saved?.error || "ثبت رسانه ناموفق بود.");

      form.reset();
      setKind("image");
      setMessage("فایل با موفقیت اضافه شد.");
      router.refresh();
    } catch (error) {
      setMessage(error?.message || "خطایی هنگام آپلود رخ داد.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-media-upload" onSubmit={handleSubmit}>
      {showProjectSelect ? (
        <div className="admin-field">
          <label htmlFor="media_project_id">Project</label>
          <select id="media_project_id" name="project_id" defaultValue={defaultProjectId} required>
            <option value="">Select a project</option>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.slug}</option>)}
          </select>
        </div>
      ) : <input type="hidden" name="project_id" value={defaultProjectId} />}
      <div className="admin-field">
        <label htmlFor="media_upload_file">Photo or video · max 25 MB</label>
        <input
          id="media_upload_file"
          name="file"
          type="file"
          accept={ACCEPTED}
          required
          disabled={busy}
          onChange={(event) => setKind(event.target.files?.[0]?.type?.startsWith("video/") ? "video" : "image")}
        />
        <p className="admin-field__hint">Images: JPG, PNG, WebP, AVIF · Video: MP4, WebM, MOV</p>
      </div>
      <div className="admin-field">
        <label htmlFor="media_role">Media role</label>
        <select id="media_role" name="role" defaultValue="gallery" disabled={busy || kind === "video"}>
          <option value="cover">Cover image</option>
          <option value="gallery">Gallery</option>
          <option value="diagram">Diagram</option>
          <option value="attachment">Attachment</option>
        </select>
        {kind === "video" ? <p className="admin-field__hint">Videos are added to the project gallery.</p> : null}
      </div>
      <div className="admin-field">
        <label htmlFor="media_alt_en">English alt text / description</label>
        <input id="media_alt_en" name="alt_en" type="text" maxLength={300} disabled={busy} />
      </div>
      <div className="admin-field">
        <label htmlFor="media_alt_fa">توضیح فارسی</label>
        <input id="media_alt_fa" name="alt_fa" type="text" maxLength={300} disabled={busy} />
      </div>
      <div className="admin-media-upload__actions">
        <button className="admin-submit" type="submit" disabled={busy || !projects.length && showProjectSelect}>
          {busy ? "Uploading…" : "Add media ↗"}
        </button>
        {message ? <p role="status" aria-live="polite">{message}</p> : null}
      </div>
    </form>
  );
}
