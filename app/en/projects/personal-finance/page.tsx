import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "en",
  paths: { es: "/es/proyectos/finanzas-personales", en: "/en/projects/personal-finance" },
  title: "Personal finance management",
  description: "A local tool for budgeting, emergency funds, investments, and net-worth evolution.",
});

export default function Page() {
  return <CaseStudy locale="en" slug="finanzas-personales" />;
}
