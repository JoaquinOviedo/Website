import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "es",
  paths: { es: "/es/proyectos/wirin", en: "/en/projects/wirin" },
  title: "WIRIN — Caso de estudio",
  description: "Sistema de accesibilidad bibliográfica con .NET 8 y Angular 17, desplegado en Azure y en validación institucional con la biblioteca de la UNLaM.",
});

export default function Page() {
  return <CaseStudy locale="es" slug="wirin" />;
}
