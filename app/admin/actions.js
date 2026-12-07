"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

async function requireAdminUser() {
  const { supabase, user } = await requireAdmin();
  return { supabase, user };
}

export async function signIn(formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) redirect("/admin/login?error=missing");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=invalid");

  const { data: { user } } = await supabase.auth.getUser();
  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", user?.id || "").maybeSingle();
  if (!user || !admin) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }
  redirect("/admin");
}

export async function requestPasswordReset(formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!email) redirect("/admin/login?error=missing");
  const supabase = await createClient();
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "https://rovorarchitecture.vercel.app"}/auth/callback?next=/admin/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) redirect("/admin/login?error=recovery");
  redirect("/admin/login?sent=1");
}

export async function updatePassword(formData) {
  const password = String(formData.get("password") || "");
  if (password.length < 10) redirect("/admin/reset-password?error=password");
  const { supabase } = await requireAdminUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/admin/reset-password?error=update");
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveProject(formData) {
  const { supabase } = await requireAdminUser();
  const id = String(formData.get("id") || "").trim();
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect(id ? `/admin/projects/${id}?error=slug` : "/admin/projects/new?error=slug");

  const status = ["draft", "published", "archived"].includes(String(formData.get("status"))) ? String(formData.get("status")) : "draft";
  const yearValue = String(formData.get("year") || "").trim();
  const { data: existingProject } = id
    ? await supabase.from("projects").select("published_at").eq("id", id).maybeSingle()
    : { data: null };
  const projectPayload = {
    slug,
    project_number: String(formData.get("project_number") || "").trim() || null,
    project_type: String(formData.get("project_type") || "").trim() || null,
    year: yearValue && /^\d{4}$/.test(yearValue) ? Number(yearValue) : null,
    year_label: yearValue && !/^\d{4}$/.test(yearValue) ? yearValue : null,
    location: String(formData.get("location") || "").trim() || null,
    status,
    featured: formData.get("featured") === "on",
    display_order: Number.parseInt(String(formData.get("display_order") || "0"), 10) || 0,
    diagram_type: String(formData.get("diagram_type") || "").trim() || null,
    updated_at: new Date().toISOString(),
    published_at: status === "published" ? (existingProject?.published_at || new Date().toISOString()) : null,
  };

  let projectId = id;
  if (id) {
    const { data, error } = await supabase.from("projects").update(projectPayload).eq("id", id).select("id").single();
    if (error) redirect(`/admin/projects/${id}?error=save`);
    projectId = data.id;
  } else {
    const { data, error } = await supabase.from("projects").insert(projectPayload).select("id").single();
    if (error) redirect("/admin/projects/new?error=save");
    projectId = data.id;
  }

  for (const locale of ["en", "fa"]) {
    const prefix = locale + "_";
    const title = String(formData.get(prefix + "title") || "").trim();
    if (!title) redirect(`/admin/projects/${projectId}?error=translation`);
    const movesRaw = String(formData.get(prefix + "design_moves") || "").trim();
    let designMoves = [];
    if (movesRaw) {
      try {
        designMoves = JSON.parse(movesRaw);
        if (!Array.isArray(designMoves)) throw new Error("Expected an array");
      } catch {
        redirect(`/admin/projects/${projectId}?error=moves`);
      }
    }
    const translation = {
      project_id: projectId, locale, title,
      type_label: String(formData.get(prefix + "type_label") || "").trim() || null,
      description: String(formData.get(prefix + "description") || "").trim() || null,
      concept: String(formData.get(prefix + "concept") || "").trim() || null,
      design_intent: String(formData.get(prefix + "design_intent") || "").trim() || null,
      spatial_strategy: String(formData.get(prefix + "spatial_strategy") || "").trim() || null,
      diagram_caption: String(formData.get(prefix + "diagram_caption") || "").trim() || null,
      materials: String(formData.get(prefix + "materials") || "").split(",").map((item) => item.trim()).filter(Boolean),
      status_label: String(formData.get(prefix + "status_label") || "").trim() || null,
      design_moves: designMoves,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("project_translations").upsert(translation, { onConflict: "project_id,locale" });
    if (error) redirect(`/admin/projects/${projectId}?error=translation`);
  }

  await supabase.from("project_media").update({ is_published: status === "published" }).eq("project_id", projectId);
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/media");
  redirect("/admin/projects?saved=1");
}

export async function uploadProjectMedia(formData) {
  const { supabase } = await requireAdminUser();
  const projectId = String(formData.get("project_id") || "");
  const file = formData.get("file");
  const role = ["cover", "gallery", "diagram", "attachment"].includes(String(formData.get("role"))) ? String(formData.get("role")) : "gallery";
  if (!projectId || !(file instanceof File) || file.size === 0) redirect(`/admin/projects/${projectId}?error=file`);
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowed.includes(file.type) || file.size > 25 * 1024 * 1024) redirect(`/admin/projects/${projectId}?error=filetype`);

  const { data: project } = await supabase.from("projects").select("id,slug,status").eq("id", projectId).maybeSingle();
  if (!project) redirect("/admin/projects?error=project");
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "img";
  const path = `${project.id}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage.from("rovor-project-media").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
  if (uploadError) redirect(`/admin/projects/${projectId}?error=upload`);
  const { error: insertError } = await supabase.from("project_media").insert({
    project_id: projectId, storage_path: path, role, sort_order: 0,
    is_published: project.status === "published",
    alt_en: String(formData.get("alt_en") || "").trim() || null,
    alt_fa: String(formData.get("alt_fa") || "").trim() || null,
  });
  if (insertError) {
    await supabase.storage.from("rovor-project-media").remove([path]);
    redirect(`/admin/projects/${projectId}?error=media`);
  }
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/media");
  redirect(`/admin/projects/${projectId}?uploaded=1`);
}

export async function deleteProjectMedia(formData) {
  const { supabase } = await requireAdminUser();
  const mediaId = String(formData.get("media_id") || "");
  const projectId = String(formData.get("project_id") || "");
  const { data: media } = await supabase.from("project_media").select("id,storage_path").eq("id", mediaId).eq("project_id", projectId).maybeSingle();
  if (!media) redirect(`/admin/projects/${projectId}?error=media`);
  const { error: storageError } = await supabase.storage.from("rovor-project-media").remove([media.storage_path]);
  if (storageError) redirect(`/admin/projects/${projectId}?error=delete`);
  const { error: rowError } = await supabase.from("project_media").delete().eq("id", mediaId);
  if (rowError) redirect(`/admin/projects/${projectId}?error=delete`);
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/media");
  redirect(`/admin/projects/${projectId}?deleted=1`);
}


export async function updateEnquiryStatus(formData) {
  const { supabase } = await requireAdminUser();
  const id = String(formData.get("enquiry_id") || "");
  const status = String(formData.get("status") || "");
  if (!id || !["new", "reviewing", "replied", "archived"].includes(status)) redirect("/admin/enquiries?error=status");
  const { error } = await supabase.from("project_enquiries").update({ status }).eq("id", id);
  if (error) redirect("/admin/enquiries?error=status");
  revalidatePath("/admin/enquiries");
  redirect("/admin/enquiries?saved=1");
}
