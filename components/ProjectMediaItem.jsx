import ProjectImage from "@/components/ProjectImage";

export default function ProjectMediaItem({ item, alt, className, sizes = "100vw" }) {
  if (!item) return null;
  if (item.mediaType === "video") {
    return (
      <video
        src={item.url}
        className={className}
        controls
        playsInline
        preload="metadata"
        aria-label={alt || "ROVOR project film"}
      />
    );
  }
  return <ProjectImage src={item.url} alt={alt} className={className} sizes={sizes} />;
}
