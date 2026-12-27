import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "es",
  paths: { es: "/es/proyectos/finanzas-personales", en: "/en/projects/personal-finance" },
  title: "Gestión financiera personal",
  description: "Herramienta local para presupuesto, fondo de emergencia, inversiones y evolución patrimonial.",
});

export default function Page() {
  return <CaseStudy locale="es" slug="finanzas-personales" />;
}
