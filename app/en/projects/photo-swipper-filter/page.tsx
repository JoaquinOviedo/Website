import { CaseStudy } from "@/components/CaseStudy";
import { photoSwipperFilterProject as project } from "@/content/projects/photoSwipperFilter";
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
