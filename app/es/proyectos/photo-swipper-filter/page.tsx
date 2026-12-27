import { CaseStudy } from "@/components/CaseStudy";
import { photoSwipperFilterProject as project } from "@/content/projects/photoSwipperFilter";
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
