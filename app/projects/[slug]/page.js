import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioExperience from "@/components/StudioExperience";
import Reveal from "@/components/Reveal";
import ConceptDiagram from "@/components/ConceptDiagram";
import { getProject } from "@/lib/public-projects";
import ProjectImage from "@/components/ProjectImage";
import ProjectMediaItem from "@/components/ProjectMediaItem";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await getProject(slug, "en");
  const project = result?.project;
  return {
    title: project ? project.title : "Selected Work",
    description: project?.description || "Selected architecture work by ROVOR Studio.",
    alternates: project ? { canonical: `/projects/${project.slug}`, languages: { en: `/projects/${project.slug}`, fa: `/fa/projects/${project.slug}` } } : undefined,
    openGraph: project ? { title: `${project.title} — ROVOR`, description: project.description, images: project.image ? [project.image] : [] } : undefined,
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const result = await getProject(slug, "en");
  if (!result) notFound();
  const { project, index, projects } = result;
  const nextProject = projects[(index + 1) % projects.length];
  const galleryMedia = project.galleryMedia?.length ? project.galleryMedia : (project.image ? [{ id: "cover-fallback", url: project.image, mediaType: "image" }] : []);

  return (
    <StudioExperience>
      <Navbar />
      <main id="main-content" className="project-detail">
        <section className="project-detail__hero">
          <ProjectImage src={project.image} alt={`${project.title} — architectural concept study`} className="project-detail__hero-image" priority sizes="100vw" />
          <div className="project-detail__hero-veil" />
          <div className="project-detail__hero-content">
            <p className="eyebrow">{project.number} / {project.type}</p>
            <h1>{project.title}</h1>
            <p className="project-detail__hero-description">{project.description}</p>
          </div>
          <span className="project-detail__hero-index">{project.year} — ROVOR STUDIO</span>
        </section>

        <section className="project-detail__overview section-wrap">
          <div className="section-kicker"><span>01</span><span>Project overview</span></div>
          <div className="project-detail__overview-grid">
            <Reveal><h2>Space shaped by<br /><em>intention.</em></h2></Reveal>
            <Reveal delay={120}>
              <p>{project.concept}</p>
              <div className="project-facts">
                <div><span>Year</span><strong>{project.year}</strong></div>
                <div><span>Type</span><strong>{project.type}</strong></div>
                <div><span>Location</span><strong>{project.location}</strong></div>
                <div><span>Materials</span><strong>{project.materials}</strong></div>
                <div><span>Status</span><strong>{project.status}</strong></div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="project-detail__intent section-wrap">
          <div className="section-kicker"><span>02</span><span>Design intent</span></div>
          <div className="project-detail__intent-grid">
            <Reveal><h2>Start with<br /><em>a question.</em></h2></Reveal>
            <Reveal delay={100}><p>{project.designIntent}</p></Reveal>
          </div>
          <div className="project-detail__moves">
            {project.designMoves.map(([number, title, description]) => (
              <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </section>

        <section className="project-detail__diagram section-wrap">
          <div className="section-kicker"><span>03</span><span>Spatial thinking</span></div>
          <div className="project-detail__diagram-grid">
            <div><h2>Ideas into<br /><em>relationships.</em></h2><p>{project.spatialStrategy}</p></div>
            <figure className="concept-diagram">
              <ConceptDiagram type={project.diagram} />
              <figcaption><span>{project.diagramCaption}</span><small>ILLUSTRATIVE CONCEPT DIAGRAM / NOT TO SCALE</small></figcaption>
            </figure>
          </div>
        </section>

        {galleryMedia.length ? <section className="project-detail__gallery">
          <Reveal className="project-detail__gallery-main">
            <ProjectMediaItem item={galleryMedia[0]} alt={`${project.title} — architectural visual study`} className="project-detail__gallery-image" sizes="(max-width: 760px) 100vw, 82vw" />
          </Reveal>
          <div className="project-detail__gallery-caption">
            <span>04 / Visual studies</span>
            <p>Material, light, and the experience of space.</p>
          </div>
          {galleryMedia.slice(1).map((item, index) => (
            <Reveal key={item.id} className="project-detail__gallery-secondary" delay={100 + index * 80}>
              <ProjectMediaItem item={item} alt={`${project.title} — material and spatial atmosphere`} className="project-detail__gallery-image" sizes="(max-width: 760px) 100vw, 58vw" />
            </Reveal>
          ))}
        </section> : null}

        <section className="project-detail__closing section-wrap">
          <p className="eyebrow">Continue exploring</p>
          <Link href={`/projects/${nextProject.slug}`} className="next-project">
            <span><small>Next project / {nextProject.number}</small><strong>{nextProject.title}</strong></span>
            <span className="next-project__arrow">↗</span>
          </Link>
          <Link href="/work" className="text-link">All selected work <span>↗</span></Link>
        </section>
      </main>
      <Footer />
    </StudioExperience>
  );
}
