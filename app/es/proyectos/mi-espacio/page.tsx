import { CaseStudy } from "@/components/CaseStudy";
import { miEspacioProject as project } from "@/content/projects/miEspacio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "es",
  paths: project.path,
  title: project.title,
  description: project.summary.es,
});

export default function Page() {
  return <CaseStudy locale="es" slug={project.slug} />;
}
