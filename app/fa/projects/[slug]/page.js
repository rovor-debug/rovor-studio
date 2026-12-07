import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioExperience from "@/components/StudioExperience";
import Reveal from "@/components/Reveal";
import ConceptDiagram from "@/components/ConceptDiagram";
import ProjectImage from "@/components/ProjectImage";
import ProjectMediaItem from "@/components/ProjectMediaItem";
import { getProject } from "@/lib/public-projects";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await getProject(slug, "fa");
  const project = result?.project;
  if (!project) return { title: "آثار منتخب" };
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/fa/projects/${slug}`, languages: { en: `/projects/${slug}`, fa: `/fa/projects/${slug}` } },
    openGraph: { title: `${project.title} — روور`, description: project.description, images: project.image ? [project.image] : [] }
  };
}

export default async function PersianProjectPage({ params }) {
  const { slug } = await params;
  const result = await getProject(slug, "fa");
  if (!result) notFound();
  const { project, index, projects } = result;
  const next = projects[(index + 1) % projects.length];
  const galleryMedia = project.galleryMedia?.length ? project.galleryMedia : (project.image ? [{ id: "cover-fallback", url: project.image, mediaType: "image" }] : []);

  return <StudioExperience><Navbar /><main id="main-content" className="project-detail fa-inner">
    <section className="project-detail__hero"><ProjectImage src={project.image} alt={`${project.title} — مطالعه‌ی مفهومی معماری`} className="project-detail__hero-image" priority sizes="100vw" /><div className="project-detail__hero-veil" /><div className="project-detail__hero-content"><p className="eyebrow">{project.number} / {project.type}</p><h1>{project.title}</h1><p className="project-detail__hero-description">{project.description}</p></div><span className="project-detail__hero-index">{project.year} — روور</span></section>
    <section className="project-detail__overview section-wrap"><div className="section-kicker"><span>۰۱</span><span>نگاهی به پروژه</span></div><div className="project-detail__overview-grid"><Reveal><h2>فضا در خدمت<br /><em>اندیشه.</em></h2></Reveal><Reveal delay={120}><p>{project.concept}</p><div className="project-facts"><div><span>سال</span><strong>{project.year}</strong></div><div><span>گونه</span><strong>{project.type}</strong></div><div><span>موقعیت</span><strong>{project.location}</strong></div><div><span>مصالح</span><strong>{project.materials}</strong></div><div><span>وضعیت</span><strong>{project.status}</strong></div></div></Reveal></div></section>
    <section className="project-detail__intent section-wrap"><div className="section-kicker"><span>۰۲</span><span>نیت طراحی</span></div><div className="project-detail__intent-grid"><Reveal><h2>آغاز با<br /><em>یک پرسش.</em></h2></Reveal><Reveal delay={100}><p>{project.designIntent}</p></Reveal></div><div className="project-detail__moves">{project.designMoves.map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    <section className="project-detail__diagram section-wrap"><div className="section-kicker"><span>۰۳</span><span>اندیشه‌ی فضایی</span></div><div className="project-detail__diagram-grid"><div><h2>ایده‌ها در قالب<br /><em>رابطه‌ها.</em></h2><p>{project.spatialStrategy}</p></div><figure className="concept-diagram"><ConceptDiagram type={project.diagram} /><figcaption><span>{project.diagramCaption}</span><small>دیاگرام مفهومی / بدون مقیاس</small></figcaption></figure></div></section>
    {galleryMedia.length ? <section className="project-detail__gallery">
      <Reveal className="project-detail__gallery-main"><ProjectMediaItem item={galleryMedia[0]} alt={`${project.title} — مطالعه‌ی بصری معماری`} className="project-detail__gallery-image" sizes="(max-width: 760px) 100vw, 82vw" /></Reveal>
      <div className="project-detail__gallery-caption"><span>۰۴ / مطالعات بصری</span><p>ماده، نور و تجربه‌ی فضا.</p></div>
      {galleryMedia.slice(1).map((item, index) => <Reveal key={item.id} className="project-detail__gallery-secondary" delay={100 + index * 80}><ProjectMediaItem item={item} alt={`${project.title} — اتمسفر فضایی و مادی`} className="project-detail__gallery-image" sizes="(max-width: 760px) 100vw, 58vw" /></Reveal>)}
    </section> : null}
    <section className="project-detail__closing section-wrap"><p className="eyebrow">ادامه‌ی کاوش</p><Link href={`/fa/projects/${next.slug}`} className="next-project"><span><small>مطالعه‌ی بعدی / {next.number}</small><strong>{next.title}</strong></span><span className="next-project__arrow">↗</span></Link><Link href="/fa/work" className="text-link">بازگشت به آثار منتخب <span>↖</span></Link></section>
    <p className="fa-disclaimer">این صفحه یک مطالعه‌ی مفهومی است و پروژه‌ی اجراشده یا نقشه‌ی قابل ساخت را نمایش نمی‌دهد.</p>
  </main><Footer /></StudioExperience>;
}
