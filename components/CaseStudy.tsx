import { AiToolLabel } from "@/components/AiToolIcon";
import { copy } from "@/content/copy";
import { profile, projects, type Locale } from "@/content/portfolio";
import { ProjectGallery, type GallerySlug } from "@/components/ProjectGallery";
import { projectMedia } from "@/content/projectMedia";
import { ProjectPrototype } from "@/components/ProjectPrototype";
import { ThemeControl } from "@/components/ThemeControl";
import { withBasePath } from "@/lib/basePath";
import { technologyKey } from "@/lib/technology";

export function CaseStudy({ locale, slug }: { locale: Locale; slug: string }) {
  const t = copy[locale];
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://joaquinoviedo.com";
  const localizedPath = project.path[locale];
  const otherLocale = locale === "es" ? "en" : "es";
  const detailLabel = project.type === "academic" ? t.caseStudyLabel : t.projectDetailsLabel;
  const hasContribution = project.type !== "personal";
  const update = project.statusUpdate;
  const hasGallery = Object.hasOwn(projectMedia, slug);
  const isSimulator = project.group === "simulator";
  const sectionNumbers = hasContribution
    ? { outcome: "03", stack: "04", evidence: "05", prototype: "06" }
    : { outcome: "02", stack: "03", evidence: "04", prototype: "05" };
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.summary[locale],
    applicationCategory: isSimulator ? "GameApplication" : project.type === "academic" ? "EducationalApplication" : "ProductivityApplication",
    ...(isSimulator || project.slug === "mi-espacio" ? { operatingSystem: "Windows" } : {}),
    url: project.demo ?? `${base}${localizedPath}`,
    author: { "@type": "Person", name: profile.name, url: base },
    inLanguage: locale,
  };
  return (
    <main className="case-page" id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <nav className="case-nav">
        <a href={withBasePath(`/${locale}`)}>{profile.name}</a>
        <div>
          <ThemeControl locale={locale} compact />
          <a href={withBasePath(project.path[otherLocale])} hrefLang={otherLocale}>{otherLocale.toUpperCase()}</a>
          <a href={`${withBasePath(`/${locale}`)}#proyectos`}>← {t.back}</a>
        </div>
      </nav>
      <article className={`case-article case-${project.slug}`}>
        <header className="case-hero">
          {project.logo && (
            <span className="case-project-logo">
              <img className="logo-light" src={withBasePath(project.logo)} alt="" width="512" height="437" />
              {project.logoDark && <img className="logo-dark" src={withBasePath(project.logoDark)} alt="" width="512" height="437" />}
            </span>
          )}
          <p className="eyebrow">
            <span />
            {detailLabel} · {project.status[locale]}{project.year ? ` · ${project.year}` : ""}
          </p>
          <h1 className={project.logo ? "sr-only" : undefined}>{project.title}</h1>
          <p>{project.summary[locale]}</p>
          <div className="cta-row">
            {project.demo && (
              <a className="button primary" href={project.demo} target="_blank" rel="noreferrer">
                {t.demo} ↗
              </a>
            )}
            <a className="button secondary" href={`${withBasePath(`/${locale}`)}#contacto`}>
              {t.contact} →
            </a>
          </div>
          {project.repositories && (
            <div className="case-repositories" aria-label={t.sourceCode}>
              <span>{t.sourceCode}</span>
              {project.repositories.map((repository) => (
                <a key={repository.url} href={repository.url} target="_blank" rel="noreferrer">
                  {repository.label} ↗
                </a>
              ))}
            </div>
          )}
        </header>
        {project.image && project.imageDescription && (
          <figure className="case-project-figure">
            <img src={withBasePath(project.image)} alt={project.imageDescription[locale]} width="1200" height="720" />
            <figcaption>
              {project.imageDescription[locale]}
              {project.imageCredit && <> <a href={project.imageCredit.url}>{project.imageCredit.label}</a></>}
            </figcaption>
          </figure>
        )}
        {update && (
          <section className="case-feature-list case-status" aria-labelledby="case-status-title">
            <h2 id="case-status-title">{t.projectStatusUpdate}</h2>
            <time dateTime={update.date}>{update.dateLabel[locale]}</time>
            <p>{update.summary[locale]}</p>
            {update.aiTools && (
              <div className="case-ai-tools">
                <span id="case-ai-tools-label">{t.projectAITools}</span>
                <ul aria-labelledby="case-ai-tools-label">
                  {update.aiTools.map((tool) => <li key={tool}><AiToolLabel tool={tool} /></li>)}
                </ul>
              </div>
            )}
            <ul>
              {update.progress[locale].map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p><strong>{t.projectNextSteps}</strong> {update.next[locale]}</p>
          </section>
        )}
        <div className={`case-grid${hasContribution ? "" : " personal-project"}`}>
          <section>
            <p>01 /</p>
            <h2>{isSimulator ? t.projectGoal : t.problem}</h2>
            <p>{project.problem[locale]}</p>
          </section>
          {hasContribution && (
            <section>
              <p>02 /</p>
              <h2>{t.contribution}</h2>
              <p>{project.role[locale]}</p>
            </section>
          )}
          <section>
            <p>{sectionNumbers.outcome} /</p>
            <h2>{t.outcome}</h2>
            <p>{project.learnings[locale]}</p>
          </section>
          <section className="wide case-stack">
            <div>
              <p>{sectionNumbers.stack} /</p>
              <h2>{t.stackAndProcess}</h2>
            </div>
            <ul className="tech-list">
              {project.technologies.map((tech, index) => (
                <li className={index < 2 ? "primary-tech" : undefined} data-tech={technologyKey(tech)} key={tech}>{tech}</li>
              ))}
              {project.aiAssisted && (
                <li className="ai-tech">{project.aiAssisted === "throughout" ? t.aiThroughout : t.ai}</li>
              )}
            </ul>
          </section>
        </div>
        {project.group && (
          <section className="case-feature-list" aria-labelledby="case-features-title">
            <h2 id="case-features-title">{t.projectFeatures}</h2>
            <p>{project.solution[locale]}</p>
            <ul>
              {project.features[locale].map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            {project.aiAssisted && project.aiContribution && (
              <div className="case-ai-note">
                <h3>{t.projectAIAssistance}</h3>
                <p>{project.aiContribution[locale]}</p>
              </div>
            )}
          </section>
        )}
        {hasGallery && <section className="case-evidence" aria-labelledby="case-evidence-title">
          <header>
            <p>{sectionNumbers.evidence} /</p>
            <h2 id="case-evidence-title">{t.evidence}</h2>
          </header>
          <ProjectGallery slug={slug as GallerySlug} locale={locale} />
        </section>}
        {project.prototype && <section className="case-prototype" aria-labelledby="case-prototype-title">
          <header>
            <div>
              <p>{sectionNumbers.prototype} /</p>
              <h2 id="case-prototype-title">{t.prototypeTitle}</h2>
            </div>
            <p>{t.prototypeLead}</p>
          </header>
          <details className="prototype-disclosure">
            <summary>{t.explorePrototype} <span className="disclosure-chevron" aria-hidden="true" /></summary>
            <div className="prototype-disclosure-content">
              <ProjectPrototype slug={slug} locale={locale} />
            </div>
          </details>
        </section>}
      </article>
    </main>
  );
}
