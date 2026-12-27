import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "es",
  paths: { es: "/es/proyectos/mi-carrera-tech", en: "/en/projects/my-tech-degree" },
  title: "Mi Carrera Tech",
  description: "Herramienta local para seguir materias, exámenes, notas y correlatividades universitarias.",
});

export default function Page() {
  return <CaseStudy locale="es" slug="mi-carrera-tech" />;
}
