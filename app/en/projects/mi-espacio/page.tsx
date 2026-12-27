import { CaseStudy } from "@/components/CaseStudy";
import { miEspacioProject as project } from "@/content/projects/miEspacio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "en",
  paths: project.path,
  title: project.title,
  description: project.summary.en,
});

export default function Page() {
  return <CaseStudy locale="en" slug={project.slug} />;
}
