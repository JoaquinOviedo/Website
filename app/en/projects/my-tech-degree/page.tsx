import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "en",
  paths: { es: "/es/proyectos/mi-carrera-tech", en: "/en/projects/my-tech-degree" },
  title: "My Tech Degree",
  description: "A local tool for tracking university courses, exams, grades, and prerequisites.",
});

export default function Page() {
  return <CaseStudy locale="en" slug="mi-carrera-tech" />;
}
