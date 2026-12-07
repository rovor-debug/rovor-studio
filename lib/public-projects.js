import { createClient } from "@/lib/supabase/server";

function isVideo(item) {
  const source = item.storage_path || item.external_url || "";
  return /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(source);
}

function toProject(project, translation, media) {
  const ordered = [...media].sort((a, b) => a.sort_order - b.sort_order).map((item) => ({
    ...item,
    url: item.external_url || item.signedUrl || null,
    mediaType: isVideo(item) ? "video" : "image",
  }));
  const cover = ordered.find((item) => item.role === "cover" && item.mediaType === "image")
    || ordered.find((item) => item.mediaType === "image");
  const galleryMedia = ordered.filter((item) => item.id !== cover?.id && item.role !== "attachment" && item.url);
  const visibleMedia = galleryMedia.length ? galleryMedia : (cover ? [cover] : []);
  return {
    id: project.id,
    slug: project.slug,
    number: project.project_number || "",
    title: translation.title,
    type: translation.type_label || project.project_type || "",
    year: project.year_label || (project.year ? String(project.year) : ""),
    location: project.location || "",
    image: cover?.url || null,
    description: translation.description || "",
    concept: translation.concept || "",
    designIntent: translation.design_intent || "",
    spatialStrategy: translation.spatial_strategy || "",
    designMoves: translation.design_moves || [],
    diagram: project.diagram_type || "material",
    diagramCaption: translation.diagram_caption || "",
    materials: (translation.materials || []).join(" · "),
    status: translation.status_label || project.status,
    gallery: visibleMedia.map((item) => item.url),
    galleryMedia: visibleMedia,
    featured: project.featured,
    displayOrder: project.display_order,
    media: ordered,
  };
}

export async function getProjects(locale = "en") {
  const supabase = await createClient();
  const { data: projects = [], error } = await supabase.from("projects")
    .select("*, project_translations(*)")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !projects.length) return [];
  const ids = projects.map((item) => item.id);
  const { data: media = [] } = await supabase.from("project_media")
    .select("*").in("project_id", ids).eq("is_published", true).order("sort_order", { ascending: true });
  const grouped = media.reduce((acc, item) => { (acc[item.project_id] ||= []).push(item); return acc; }, {});
  return Promise.all(projects.map(async (project) => {
    const translation = project.project_translations?.find((item) => item.locale === locale);
    if (!translation) return null;
    const projectMedia = grouped[project.id] || [];
    const withUrls = await Promise.all(projectMedia.map(async (item) => {
      if (item.external_url || !item.storage_path) return item;
      const { data } = await supabase.storage.from("rovor-project-media").createSignedUrl(item.storage_path, 3600);
      return { ...item, signedUrl: data?.signedUrl || null };
    }));
    return toProject(project, translation, withUrls);
  })).then((items) => items.filter((item) => item && (item.image || item.media.some((entry) => entry.mediaType === "video" && entry.url))));
}

export async function getProject(slug, locale = "en") {
  const projects = await getProjects(locale);
  const index = projects.findIndex((item) => item.slug === slug);
  return index < 0 ? null : { project: projects[index], index, projects };
}
