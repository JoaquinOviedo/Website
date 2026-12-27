import { CaseStudy } from "@/components/CaseStudy";
import { balcarceProject as project } from "@/content/projects/balcarce";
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
