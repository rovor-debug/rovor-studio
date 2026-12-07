"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

const BUCKET = "rovor-project-media";
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

async function adminClient() {
  const { supabase } = await requireAdmin();
  return supabase;
}

export async function createMediaUploadTicket(input) {
  const supabase = await adminClient();
  const projectId = String(input?.projectId || "");
  const mimeType = String(input?.mimeType || "");
  const fileSize = Number(input?.fileSize || 0);
  const roleInput = String(input?.role || "gallery");
  const extension = ALLOWED_TYPES[mimeType];

  if (!projectId || !extension || !Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_FILE_SIZE) {
    return { ok: false, error: "نوع یا حجم فایل مجاز نیست. حداکثر حجم هر فایل ۲۵ مگابایت است." };
  }

  const isVideo = mimeType.startsWith("video/");
  const role = isVideo ? "gallery" : (["cover", "gallery", "diagram", "attachment"].includes(roleInput) ? roleInput : "gallery");
  const { data: project } = await supabase.from("projects").select("id,status").eq("id", projectId).maybeSingle();
  if (!project) return { ok: false, error: "پروژه انتخاب‌شده پیدا نشد." };

  const path = `${project.id}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path, { upsert: false });
  if (error || !data?.token) return { ok: false, error: "ساخت لینک امن آپلود انجام نشد. دوباره تلاش کن." };

  return { ok: true, path, token: data.token, role, projectId, isPublished: project.status === "published" };
}

export async function finalizeMediaUpload(input) {
  const supabase = await adminClient();
  const projectId = String(input?.projectId || "");
  const path = String(input?.path || "");
  const role = ["cover", "gallery", "diagram", "attachment"].includes(String(input?.role)) ? String(input.role) : "gallery";
  const altEn = String(input?.altEn || "").trim().slice(0, 300) || null;
  const altFa = String(input?.altFa || "").trim().slice(0, 300) || null;

  if (!projectId || !path.startsWith(`${projectId}/`) || path.includes("..")) {
    return { ok: false, error: "مسیر فایل معتبر نیست." };
  }

  const { data: project } = await supabase.from("projects").select("id,status").eq("id", projectId).maybeSingle();
  if (!project) return { ok: false, error: "پروژه پیدا نشد." };

  const filename = path.split("/").pop();
  const { data: storedFiles, error: listError } = await supabase.storage.from(BUCKET).list(projectId, { search: filename, limit: 10 });
  if (listError || !storedFiles?.some((file) => file.name === filename)) {
    return { ok: false, error: "فایل در فضای ذخیره‌سازی تأیید نشد." };
  }

  const { error } = await supabase.from("project_media").insert({
    project_id: projectId,
    storage_path: path,
    role,
    sort_order: 0,
    is_published: project.status === "published",
    alt_en: altEn,
    alt_fa: altFa,
  });

  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { ok: false, error: "ثبت اطلاعات رسانه انجام نشد." };
  }

  revalidatePath("/admin/media");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/fa");
  return { ok: true };
}

export async function deleteMediaFromLibrary(formData) {
  const supabase = await adminClient();
  const mediaId = String(formData.get("media_id") || "");
  const projectId = String(formData.get("project_id") || "");
  const { data: media } = await supabase.from("project_media").select("id,storage_path").eq("id", mediaId).eq("project_id", projectId).maybeSingle();
  if (!media) redirect("/admin/media?error=media");

  if (media.storage_path) {
    const { error: storageError } = await supabase.storage.from(BUCKET).remove([media.storage_path]);
    if (storageError) redirect("/admin/media?error=delete");
  }
  const { error } = await supabase.from("project_media").delete().eq("id", mediaId);
  if (error) redirect("/admin/media?error=delete");

  revalidatePath("/admin/media");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/fa");
  redirect("/admin/media?deleted=1");
}
